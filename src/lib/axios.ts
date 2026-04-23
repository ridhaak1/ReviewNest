import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // automatically sends the httpOnly cookie with every request
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only force-redirect to login when the user is already inside a protected
    // dashboard route. Public pages (/, /login, /register, etc.) handle their
    // own auth state — they should never be force-redirected.
    if (
      error.response?.status === 401 &&
      window.location.pathname.startsWith("/dashboard")
    ) {
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default api;
