import express from "express";
import { isAuthenticated } from "../middlewares/auth.js";
import {
  createWorkspace,
  deleteWorkspace,
  getUserWorkspaces,
  getWorkspaceById,
  removeMember,
  updateMemberRole,
  updateWorkspace,
} from "../controllers/workspaceController.js";

const workspaceRouter = express.Router();

// Create workspace
workspaceRouter.post("/create", isAuthenticated, createWorkspace);

// Get all workspaces of logged-in user
workspaceRouter.get("/get-user-workspace", isAuthenticated, getUserWorkspaces);

// Get single workspace (with members & boards)
workspaceRouter.get("/:workspaceId", isAuthenticated, getWorkspaceById);

// Update workspace
workspaceRouter.put("/:workspaceId", isAuthenticated, updateWorkspace);

// Delete workspace (Soft Delete Recommended)
workspaceRouter.delete("/:workspaceId", isAuthenticated, deleteWorkspace);

// Remove member from workspace
workspaceRouter.delete(
  "/:workspaceId/member/:memberId",
  isAuthenticated,
  removeMember,
);

// Update member role (Owner/Admin/Member)
workspaceRouter.patch(
  "/:workspaceId/member/:memberId/role",
  isAuthenticated,
  updateMemberRole,
);

export default workspaceRouter;
