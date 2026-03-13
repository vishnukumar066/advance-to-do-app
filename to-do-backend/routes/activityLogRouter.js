import express from "express";
import { isAuthenticated } from "../middlewares/auth.js";
import { getEntityActivityLogs, getMyActivityLogs, getWorkspaceActivityLogs } from "../controllers/activityLogController.js";

const activityLogRouter = express.Router();

// Get all logs of a workspace
activityLogRouter.get(
  "/workspace/:workspaceId",
  isAuthenticated,
  getWorkspaceActivityLogs,
);

// Get logs of specific entity (Task/Board/Workspace)
activityLogRouter.get(
  "/entity/:entityType/:entityId",
  isAuthenticated,
  getEntityActivityLogs,
);

// Get my activity logs
activityLogRouter.get("/me", isAuthenticated, getMyActivityLogs);

export default activityLogRouter;
