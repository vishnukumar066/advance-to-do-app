import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    type: {
      type: String,
      enum: [
        "TASK_CREATED",
        "TASK_ASSIGNED",
        "TASK_UPDATED",
        "INVITATION_RECEIVED",
        "INVITATION_ACCEPTED",
        "INVITATION_REJECTED",
        "ROLE_UPDATED",
        "WORKSPACE_UPDATED",
        "WORKSPACE_DELETED",
        "MEMBER_REMOVED",
        "BOARD_CREATED",
        "BOARD_UPDATED",
        "BOARD_ARCHIVED",
      ],
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    entityId: {
      type: mongoose.Schema.Types.ObjectId,
    },

    entityType: {
      type: String,
      enum: ["Task", "Board", "Workspace"],
    },

    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: Date,
  },
  { timestamps: true },
);

export const Notification = mongoose.model("Notification", notificationSchema);
