import axios from "axios";
import { showError, showSuccess } from "../utils/toast";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

//  Request interceptor: Add token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: success & error
API.interceptors.response.use(
  (response) => {
    // Check if backend sends a success message
    const successMsg = response?.data?.message;
    if (successMsg) {
      showSuccess(successMsg);
    }
    return response?.data;
  },
  (error) => {
    const message =
      error.response?.data?.message ||
      "Something went wrong. Please try again.";
    const status = error.response?.status;

    if (status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/";
    }

    showError(message);
    return Promise.reject(error);
  }
);

export default API;
