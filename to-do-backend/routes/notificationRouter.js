import express from "express";
import { isAuthenticated } from "../middlewares/auth.js";
import { deleteNotification, getMyNotifications, getUnreadCount, markAllAsRead, markAsRead } from "../controllers/notificationController.js";

const notificationRouter = express.Router();

notificationRouter.get("/", isAuthenticated, getMyNotifications);
notificationRouter.get("/unread-count", isAuthenticated, getUnreadCount);

// Mark one Notification as read
notificationRouter.patch("/:notificationId/read", isAuthenticated, markAsRead);

// Mark All Notification as read
notificationRouter.patch("/read-all", isAuthenticated, markAllAsRead);
notificationRouter.delete(
  "/delete/:notificationId",
  isAuthenticated,
  deleteNotification,
);

export default notificationRouter;
