import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";
// [Member 3] Base server origin (without /api) for wwwroot static image paths
export const BACKEND_ORIGIN = "http://localhost:5000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("aqarmap_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // [Member 3] Let Axios/browser set multipart/form-data + boundary for FormData uploads
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// [Member 3] Resolves relative backend image paths (e.g. /images/properties/...) for <img>
export const resolveImageUrl = (imageUrl) => {
  if (!imageUrl) return "";
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }
  return `${BACKEND_ORIGIN}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
};

export default api;