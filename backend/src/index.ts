import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import authRoutes from "./routes/auth";
import reviewRoutes from "./routes/reviews";
import businessRoutes from "./routes/businesses";
import settingsRoutes from "./routes/settings";
import subscriptionRoutes from "./routes/subscriptions";
import googleRoutes from "./routes/google.routes";
import simulatorRoutes from "./routes/simulator";
import { errorHandler } from "./middleware/errorHandler";
import {
  startWeeklyScheduler,
  startMonthlyScheduler,
} from "./services/schedulerService";
import { startSyncJob } from "./jobs/syncReviews.job";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(cookieParser());
app.use(express.json());

// Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "ReviewNest API is running" });
});
app.use("/api/auth", authRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/businesses", businessRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/subscription", subscriptionRoutes);
app.use("/api/google", googleRoutes);
app.use("/api/simulator", simulatorRoutes);

// Error handler
app.use(errorHandler);

mongoose
  .connect(process.env.MONGODB_URI as string)
  .then(() => {
    console.log("✅ Connected to MongoDB");
    startWeeklyScheduler();
    startMonthlyScheduler();
    startSyncJob();
    console.log("⏰ Schedulers started");
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

export default app;
