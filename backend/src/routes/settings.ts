import { Router, Response } from "express";
import User from "../models/User";
import { protect, AuthRequest } from "../middleware/auth";

const router = Router();
router.use(protect);

/* ── PUT /api/settings/profile ── update user profile */
router.put(
  "/profile",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { name, phone, language } = req.body;

      const user = await User.findByIdAndUpdate(
        req.user!._id,
        { name, phone, language },
        { new: true, runValidators: true },
      ).select("-passwordHash");

      res.json({ success: true, data: user });
    } catch {
      res.status(500).json({ success: false, message: "Server error" });
    }
  },
);

/* ── PUT /api/settings/password ── change password */
router.put(
  "/password",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        res
          .status(400)
          .json({ success: false, message: "Both passwords are required" });
        return;
      }

      const user = await User.findById(req.user!._id).select("+passwordHash");
      if (!user) {
        res.status(404).json({ success: false, message: "User not found" });
        return;
      }

      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        res
          .status(400)
          .json({ success: false, message: "Current password is incorrect" });
        return;
      }

      user.passwordHash = newPassword;
      await user.save();

      res.json({ success: true, message: "Password updated successfully" });
    } catch {
      res.status(500).json({ success: false, message: "Server error" });
    }
  },
);

export default router;
