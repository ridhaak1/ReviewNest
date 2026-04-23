import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};
import User from "../models/User";
import Business, { BELGIAN_PROVINCES } from "../models/Business";

const router = Router();

/* ── Rate Limiters ── */

// Login: 5 attempts per 15 minutes per IP — brute-force protection
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
  skipSuccessfulRequests: true, // successful requests are not counted against the limit
});

// Register: 5 accounts per hour per IP — spam registration protection
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Too many accounts created from this IP. Please try again after an hour.",
  },
});

/* ── Register ── */
router.post(
  "/register",
  registerLimiter,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, email, password, businessName, category, city, phone } =
        req.body;

      // Validate required fields
      if (!name || !email || !password || !businessName || !category || !city) {
        res
          .status(400)
          .json({ success: false, message: "All fields are required" });
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        res
          .status(400)
          .json({ success: false, message: "Invalid email format" });
        return;
      }

      if (password.length < 8) {
        res.status(400).json({
          success: false,
          message: "Password must be at least 8 characters",
        });
        return;
      }

      if (!BELGIAN_PROVINCES.includes(city)) {
        res.status(400).json({
          success: false,
          message: "Please select a valid Belgian province",
        });
        return;
      }

      // Check for duplicate email
      const existing = await User.findOne({ email });
      if (existing) {
        res
          .status(400)
          .json({ success: false, message: "Email already in use" });
        return;
      }

      // Create the user
      const user = await User.create({
        name,
        email,
        passwordHash: password, // will be hashed automatically in the pre-save hook
        ...(phone?.trim() ? { phone: phone.trim() } : {}),
      });

      // Automatically create a business for the new user
      const business = await Business.create({
        userId: user._id,
        name: businessName,
        category,
        city,
      });

      // Generate a JWT and persist it as an httpOnly cookie
      const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET as string,
        {
          expiresIn: "7d",
        },
      );
      res.cookie("token", token, COOKIE_OPTIONS);

      res.status(201).json({
        success: true,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          plan: user.plan,
          language: user.language,
        },
        business: {
          id: business._id,
          name: business.name,
          category: business.category,
          city: business.city,
        },
      });
    } catch (err) {
      res.status(500).json({ success: false, message: "Server error" });
    }
  },
);

/* ── Login ── */
router.post(
  "/login",
  loginLimiter,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res
          .status(400)
          .json({ success: false, message: "Email and password are required" });
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        res
          .status(400)
          .json({ success: false, message: "Invalid email format" });
        return;
      }

      // Fetch the user including the hashed password for comparison
      const user = await User.findOne({ email }).select("+passwordHash");
      if (!user) {
        res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });
        return;
      }

      // Verify the password
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });
        return;
      }

      // Generate a JWT and persist it as an httpOnly cookie
      const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET as string,
        {
          expiresIn: "7d",
        },
      );
      res.cookie("token", token, COOKIE_OPTIONS);

      // Fetch the linked business
      const business = await Business.findOne({ userId: user._id });

      res.json({
        success: true,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          plan: user.plan,
          language: user.language,
        },
        business: business
          ? {
              id: business._id,
              name: business.name,
              category: business.category,
              city: business.city,
            }
          : null,
      });
    } catch {
      res.status(500).json({ success: false, message: "Server error" });
    }
  },
);

/* ── Get current user ── */
router.get("/me", async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      res.status(401).json({ success: false, message: "Not authorized" });
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
      id: string;
    };
    const user = await User.findById(decoded.id).select("-passwordHash");

    if (!user) {
      res.status(404).json({ success: false, message: "User not found" });
      return;
    }

    const business = await Business.findOne({ userId: user._id });

    res.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        plan: user.plan,
        language: user.language,
      },
      business,
    });
  } catch {
    res.status(401).json({ success: false, message: "Token invalid" });
  }
});

/* ── Logout ── */
router.post("/logout", (_req: Request, res: Response) => {
  res.clearCookie("token", { ...COOKIE_OPTIONS, maxAge: 0 });
  res.json({ success: true });
});

export default router;
