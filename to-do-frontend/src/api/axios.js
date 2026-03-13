import axios from "axios";
import { getAccessToken, removeAccessToken } from "../utils/storage";

const API = axios.create({
  baseURL: "http://localhost:3000/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Send cookies with requests
});

// Attach token automatically
API.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    // Send in both Authorization header and as cookie
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global 401 handler
API.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      removeAccessToken();
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default API;
