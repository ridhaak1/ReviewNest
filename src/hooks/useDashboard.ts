import { useState, useEffect } from "react";
import api from "../lib/axios";

interface DashboardStats {
  totalReviews: number;
  avgRating: number;
  negativeCount: number;
  repliedCount: number;
  responseRate: number;
  byPlatform: { _id: string; count: number; avgRating: number }[];
  byRating: { _id: number; count: number }[];
  recentWeek: { _id: string; count: number; avgRating: number }[];
}

interface Review {
  _id: string;
  platform: string;
  author: string;
  rating: number;
  text: string;
  date: string;
  isNegative: boolean;
  replied: boolean;
}

export const useDashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, reviewsRes] = await Promise.all([
          api.get("/reviews/stats"),
          api.get("/reviews?limit=5&sort=newest"),
        ]);
        setStats(statsRes.data.data);
        setReviews(reviewsRes.data.data);
      } catch {
        setError("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return { stats, reviews, loading, error };
};
