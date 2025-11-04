// src/lib/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "https://148gnqs2-8000.inc1.devtunnels.ms", // apna baseURL yahan set kar
  headers: {
    "Content-Type": "application/json",
  },
});
  
// Automatically add Bearer token if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token"); // ya "access_token"
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;