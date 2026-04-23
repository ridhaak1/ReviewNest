import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface Props {
  children: React.ReactNode;
}

/**
 * Redirects authenticated users away from public-only pages
 * (login, register) straight to the dashboard.
 */
export const PublicOnlyRoute = ({ children }: Props) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return null; // wait silently — ProtectedRoute already shows a spinner elsewhere

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return <>{children}</>;
};
