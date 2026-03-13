import { Notification } from "../models/notificationModel.js";

export const createNotification = async ({
  recipient,
  sender,
  type,
  title,
  message,
  entityId,
  entityType,
}) => {
  try {
    if (!recipient) return;

    await Notification.create({
      recipient,
      sender,
      type,
      title,
      message,
      entityId,
      entityType,
    });
  } catch (error) {
    console.error("Notification Error:", error.message);
  }
};