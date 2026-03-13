import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getNotificationsAPI,
  getUnreadCountAPI,
  markOneAsReadAPI,
  markAllAsReadAPI,
  deleteNotificationAPI,
} from "./notificationAPI";

const initialState = {
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,
};

export const getNotifications = createAsyncThunk(
  "notification/getAll",
  getNotificationsAPI,
);

export const getUnreadCount = createAsyncThunk(
  "notification/getUnreadCount",
  getUnreadCountAPI,
);

export const markOneAsRead = createAsyncThunk(
  "notification/markOneAsRead",
  markOneAsReadAPI,
);

export const markAllAsRead = createAsyncThunk(
  "notification/markAllAsRead",
  markAllAsReadAPI,
);

export const deleteNotification = createAsyncThunk(
  "notification/delete",
  deleteNotificationAPI,
);

const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getNotifications.pending, (state) => {
        state.loading = true;
      })
      .addCase(getNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.notifications = Array.isArray(action.payload)
          ? action.payload
          : [];
      })
      .addCase(getNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(getUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload.count || 0;
      })
      .addCase(markOneAsRead.fulfilled, (state, action) => {
        const index = state.notifications.findIndex(
          (n) => n._id === action.payload._id,
        );
        if (index > -1) {
          state.notifications[index].isRead = true;
        }
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      })
      .addCase(markAllAsRead.fulfilled, (state, action) => {
        state.notifications = state.notifications.map((n) => ({
          ...n,
          isRead: true,
        }));
        state.unreadCount = 0;
      })
      .addCase(deleteNotification.fulfilled, (state, action) => {
        state.notifications = state.notifications.filter(
          (n) => n._id !== action.payload._id,
        );
      });
  },
});

export default notificationSlice.reducer;
