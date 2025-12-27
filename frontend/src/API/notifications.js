import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add auth token to requests if available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Notification API functions
export const notificationAPI = {
  // Get notifications for current user
  getUserNotifications: async (limit = 20) => {
    try {
      // 1. Fetch backend notifications (if any)
      let backendNotifications = [];
      try {
        const response = await apiClient.get(`/notifications?limit=${limit}`);
        backendNotifications = response.data.notifications || [];
      } catch (err) {
        // console.warn("Backend notification fetch failed, using local only", err);
      }

      // 2. Fetch local storage notifications (simulated real-time)
      const localNotifications = JSON.parse(localStorage.getItem("userNotifications") || "[]");

      // 3. Filter for current user (optional, if we stored all in one place, but usually local storage is per browser session)
      // Since we are simulating, we assume the machine is the user. 
      // Ideally we check recipient ID if stored in notification.

      // 4. Merge and Sort
      const allNotifications = [...localNotifications, ...backendNotifications].sort((a, b) => {
        const dateA = new Date(a.createdAt || a.receivedAt);
        const dateB = new Date(b.createdAt || b.receivedAt);
        return dateB - dateA;
      });

      return allNotifications.slice(0, limit);
    } catch (error) {
      console.error("Error fetching user notifications:", error);
      return JSON.parse(localStorage.getItem("userNotifications") || "[]");
    }
  },

  // Get all notifications (admin only)
  getAllNotifications: async () => {
    try {
      // 1. Fetch backend notifications (if any exist)
      let backendNotifications = [];
      try {
        const response = await apiClient.get("/notifications/all");
        backendNotifications = response.data.notifications || [];
      } catch (err) {
        console.warn("Backend notification fetch failed, using local only", err);
      }

      // 2. Fetch local storage notifications (simulated backend)
      const localNotifications = JSON.parse(localStorage.getItem("adminNotifications") || "[]");

      // 3. Merge and Sort
      const allNotifications = [...localNotifications, ...backendNotifications].sort((a, b) => {
        const dateA = new Date(a.createdAt || a.receivedAt);
        const dateB = new Date(b.createdAt || b.receivedAt);
        return dateB - dateA;
      });

      return allNotifications;
    } catch (error) {
      console.error("Error fetching all notifications:", error);
      // Fallback to minimal empty or local state to prevent crash
      return JSON.parse(localStorage.getItem("adminNotifications") || "[]");
    }
  },

  // Get unread notification count
  getUnreadCount: async () => {
    try {
      const response = await apiClient.get("/notifications/unread-count");
      return response.data.count;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Mark notification as read
  markAsRead: async (notificationId) => {
    try {
      const token = localStorage.getItem("token");

      // Check if this is a mock notification
      if (!token || token.startsWith("mock_admin_token") || notificationId.startsWith("mock_") || notificationId.startsWith("fallback_")) {
        // For mock notifications, just return success
        return { _id: notificationId, read: true };
      }

      const response = await apiClient.put(`/notifications/${notificationId}/read`);
      return response.data.notification;
    } catch (error) {
      // If API fails, still return success for better UX
      return { _id: notificationId, read: true };
    }
  },

  // Mark all notifications as read
  markAllAsRead: async () => {
    try {
      const response = await apiClient.put("/notifications/mark-all-read");
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

export default notificationAPI;
