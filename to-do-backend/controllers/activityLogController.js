import ErrorHandler from "../middlewares/error.js";
import { ActivityLog } from "../models/activityLogModel.js";
import { Workspace } from "../models/workspaceModel.js";
import { catchAsyncError } from "../utils/catchAsyncError.js";

// Get all activity logs of a workspace (with pagination)
export const getWorkspaceActivityLogs = catchAsyncError(
  async (req, res, next) => {
    const { workspaceId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace || workspace.isDeleted) {
      return next(new ErrorHandler("Workspace not found", 404));
    }

    // Check membership (RBAC)
    const member = workspace.members.find(
      (m) => m.user.toString() === req.user.id.toString(),
    );

    if (!member) {
      return next(new ErrorHandler("Access denied", 403));
    }

    const skip = (page - 1) * limit;

    const logs = await ActivityLog.find({ workspace: workspaceId })
      .populate("actor", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await ActivityLog.countDocuments({
      workspace: workspaceId,
    });

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      logs,
    });
  },
);


// Get activity logs of a specific entity (Task/Board/Workspace)
export const getEntityActivityLogs = catchAsyncError(async (req, res, next) => {
  const { entityType, entityId } = req.params;

  const logs = await ActivityLog.find({
    entityType,
    entityId,
  })
    .populate("actor", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: logs.length,
    logs,
  });
});

// Get current user's activity logs (optional dashboard feature)
export const getMyActivityLogs = catchAsyncError(async (req, res, next) => {
  const logs = await ActivityLog.find({
    actor: req.user.id,
  })
    .sort({ createdAt: -1 })
    .limit(50);

  res.status(200).json({
    success: true,
    count: logs.length,
    logs,
  });
});
