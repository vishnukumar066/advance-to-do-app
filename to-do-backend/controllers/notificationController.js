import ErrorHandler from "../middlewares/error.js";
import { Notification } from "../models/notificationModel.js";
import { createActivityLog } from "../services/activityLogService.js";
import { catchAsyncError } from "../utils/catchAsyncError.js";

// Get all notifications of logged-in user
export const getMyNotifications = catchAsyncError(async (req, res, next) => {
  const notifications = await Notification.find({
    recipient: req.user.id,
  })
    .sort({ createdAt: -1 })
    .populate("sender", "name email");

  res.status(200).json({
    success: true,
    count: notifications.length,
    notifications,
  });
});

// Get unread notifications count (for bell icon badge)
export const getUnreadCount = catchAsyncError(async (req, res, next) => {
  const count = await Notification.countDocuments({
    recipient: req.user.id,
    isRead: false,
  });

  res.status(200).json({
    success: true,
    unreadCount: count,
  });
});

// Mark single notification as read
export const markAsRead = catchAsyncError(async (req, res, next) => {
  const { notificationId } = req.params;

  const notification = await Notification.findById(notificationId);

  if (!notification) {
    return next(new ErrorHandler("Notification not found", 404));
  }

  // Security check
  if (notification.recipient.toString() !== req.user.id.toString()) {
    return next(new ErrorHandler("Unauthorized access", 403));
  }

  notification.isRead = true;
  notification.readAt = new Date();
  await notification.save();

  res.status(200).json({
    success: true,
    message: "Notification marked as read",
  });
});

// Mark all notifications as read (PRO feature)
export const markAllAsRead = catchAsyncError(async (req, res, next) => {
  await Notification.updateMany(
    { recipient: req.user.id, isRead: false },
    { isRead: true, readAt: new Date() },
  );

  res.status(200).json({
    success: true,
    message: "All notifications marked as read",
  });
});

// Delete notification
export const deleteNotification = catchAsyncError(async (req, res, next) => {
  const { notificationId } = req.params;

  const notification = await Notification.findById(notificationId);

  if (!notification) {
    return next(new ErrorHandler("Notification not found", 404));
  }

  if (notification.recipient.toString() !== req.user.id.toString()) {
    return next(new ErrorHandler("Unauthorized access", 403));
  }

  await notification.deleteOne();

  res.status(200).json({
    success: true,
    message: "Notification deleted successfully",
  });
});
