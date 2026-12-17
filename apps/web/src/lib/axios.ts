import axios from "axios";

const configuredUrl =
  (import.meta.env.VITE_API_URL as string | undefined)?.trim() ||
  "http://localhost:5000/api/v1";

const normalizedUrl = configuredUrl.replace(/\/+$/, "");

const API_BASE_URL = normalizedUrl.endsWith("/api/v1")
  ? normalizedUrl
  : normalizedUrl.endsWith("/api")
    ? `${normalizedUrl}/v1`
    : `${normalizedUrl}/api/v1`;

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// Attach the current access token to requests.
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Handle expired or invalid authentication.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      window.dispatchEvent(
        new Event("schoolos:auth-expired"),
      );
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;