import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    // Required for workspace-level filtering
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true,
    },

    // Must match service: "user" (NOT actor)
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    action: {
      type: String,
      required: true,
      index: true,
    },

    entityType: {
      type: String,
      required: true,
      index: true,
    },

    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    // Optional board reference (used in board-level filtering)
    board: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Board",
      default: null,
      index: true,
    },

    metadata: {
      type: Object,
      default: {},
    },

    // For audit + security tracking
    ipAddress: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);

export const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);

/*"USER_REGISTERED",
    "ACCOUNT_VERIFIED",
    "USER_LOGIN",
    "USER_LOGOUT",
    "PASSWORD_RESET_REQUESTED",
    "PASSWORD_RESET_SUCCESS",
    "OTP_RESENT",
    "LOGIN_OTP_SENT",
    "USER_LOGIN_GOOGLE",
    "WORKSPACE_CREATED",
  "WORKSPACE_VIEWED",
  "WORKSPACE_LIST_VIEWED",
  "WORKSPACE_UPDATED",
  "WORKSPACE_DELETED",
  "MEMBER_REMOVED",
  "MEMBER_ROLE_UPDATED",
  "BOARD_CREATED",
"BOARD_UPDATED",
"BOARD_ARCHIVED",
"BOARD_RESTORED",
"BOARD_DELETED", */
