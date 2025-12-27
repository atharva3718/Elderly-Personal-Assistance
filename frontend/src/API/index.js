import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const assistantsAPI = {
  list: async () => {
    const res = await apiClient.get("/assistants");
    return res.data;
  },
  getDashboardStats: async () => {
    const res = await apiClient.get("/admin/dashboard-stats");
    return res.data;
  },
  getRecentActivities: async () => {
    const res = await apiClient.get("/admin/recent-activities");
    return res.data;
  },
};

export default apiClient;




