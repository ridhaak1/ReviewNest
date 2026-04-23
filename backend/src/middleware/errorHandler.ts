import { Request, Response, NextFunction } from "express";

export interface AppError extends Error {
  statusCode?: number;
}

export const errorHandler = (
  err: AppError,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error";

  // Mongoose duplicate key
  if ((err as any).code === 11000) {
    res.status(400).json({ success: false, message: "Email already in use" });
    return;
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    res.status(400).json({ success: false, message });
    return;
  }

  res.status(statusCode).json({ success: false, message });
};
