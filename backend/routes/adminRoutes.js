import express from "express";
import {
  getPendingAssistants,
  verifyAssistant,
  getDashboardStats,
  getRecentActivities,
} from "../controllers/adminController.js";

const router = express.Router();
router.get("/pending-assistants", getPendingAssistants);
router.put("/verify-assistant/:id", verifyAssistant);
router.get("/dashboard-stats", getDashboardStats);
router.get("/recent-activities", getRecentActivities);
export default router;
