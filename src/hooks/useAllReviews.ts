import { useState, useEffect } from "react";
import api from "../lib/axios";
import { MOCK_REVIEWS, type Review } from "../data/mockReviews";

interface UseAllReviewsResult {
  reviews: Review[];
  isMock: boolean;
  loading: boolean;
}

export function useAllReviews(): UseAllReviewsResult {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isMock, setIsMock] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/reviews?limit=500&sort=newest")
      .then(({ data }) => {
        const fetched: Review[] = data.data ?? [];
        if (fetched.length > 0) {
          setReviews(fetched);
          setIsMock(false);
        } else {
          setReviews(MOCK_REVIEWS);
          setIsMock(true);
        }
      })
      .catch(() => {
        setReviews(MOCK_REVIEWS);
        setIsMock(true);
      })
      .finally(() => setLoading(false));
  }, []);

  return { reviews, isMock, loading };
}
