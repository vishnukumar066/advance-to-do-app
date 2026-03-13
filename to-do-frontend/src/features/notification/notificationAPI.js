import { ENDPOINTS } from "../../api/endpoints";
import API from "../../api/axios";

export const getNotificationsAPI = async () => {
  console.log("🔄 Fetching notifications");
  const res = await API.get(ENDPOINTS.NOTIFICATION.GET_ALL);
  console.log("📦 Raw API response:", res);
  console.log("📦 API response data:", res.data);

  // Handle both raw array and wrapped response
  const notifications = Array.isArray(res.data)
    ? res.data
    : res.data?.data || res.data?.notifications || [];

  console.log("✅ Processed notifications:", notifications);
  return notifications;
};

export const getUnreadCountAPI = async () => {
  const res = await API.get(ENDPOINTS.NOTIFICATION.UNREAD_COUNT);
  return res.data;
};

export const markOneAsReadAPI = async (notificationId) => {
  const res = await API.patch(ENDPOINTS.NOTIFICATION.MARK_ONE(notificationId));
  return res.data;
};

export const markAllAsReadAPI = async () => {
  const res = await API.patch(ENDPOINTS.NOTIFICATION.MARK_ALL);
  return res.data;
};

export const deleteNotificationAPI = async (notificationId) => {
  const res = await API.delete(ENDPOINTS.NOTIFICATION.DELETE(notificationId));
  return res.data;
};
