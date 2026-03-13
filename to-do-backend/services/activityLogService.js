import { ActivityLog } from "../models/activityLogModel.js";


export const createActivityLog = async ({
  user,
  action,
  entityType,
  entityId,
  workspace,
  board = null,
  metadata = {},
  ipAddress = null,
}) => {
  try {
    await ActivityLog.create({
      user,
      action,
      entityType,
      entityId,
      workspace,
      board,
      metadata,
      ipAddress,
    });
  } catch (error) {
    // IMPORTANT: Never break main flow due to logging failure
    console.error("Activity Log Error:", error.message);
  }
};
