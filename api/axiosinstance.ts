import axios from "axios";

/**
 * Global Axios instance for all API calls.
 *
 * - baseURL  : reads from .env.local (NEXT_PUBLIC_API_URL)
 * - withCredentials: true → automatically sends the httpOnly JWT cookie
 *   on every request so the backend can authenticate us.
 *
 * Interceptors:
 * - Response 401 → redirect to /login (session expired or not logged in)
 */
const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api",
  withCredentials: true, // IMPORTANT: sends JWT cookie automatically
  headers: {
    "Content-Type": "application/json",
  },
});

// ─── Response Interceptor ──────────────────────────────────────────────────────
axiosInstance.interceptors.response.use(
  // Success → just pass through
  (response) => response,

  // Error → check for 401 and redirect
  (error) => {
    if (error.response?.status === 401) {
      // Avoid redirect loops on the login/register pages themselves
      if (typeof window !== "undefined") {
        const currentPath = window.location.pathname;
        const isAuthPage = currentPath === "/login" || currentPath === "/register";
        if (!isAuthPage) {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
