import ErrorHandler from "../middlewares/error.js";
import { Workspace } from "../models/workspaceModel.js";
import { createActivityLog } from "../services/activityLogService.js";
import { createNotification } from "../services/notificationService.js";
import { catchAsyncError } from "../utils/catchAsyncError.js";

export const createWorkspace = catchAsyncError(async (req, res, next) => {
  const { name, description } = req.body;

  if (!name) {
    return next(new ErrorHandler("Workspace name is required", 400));
  }

  // Create workspace with owner as creator
  const workspace = await Workspace.create({
    name,
    description,
    owner: req.user.id,
    members: [
      {
        user: req.user.id,
        role: "owner",
      },
    ],
  });

  // ACTIVITY LOG
  await createActivityLog({
    user: req.user.id,
    action: "WORKSPACE_CREATED",
    entityType: "Workspace",
    entityId: workspace._id,
    workspace: workspace._id,
    metadata: {
      name: workspace.name,
      description: workspace.description,
    },
    ipAddress: req.ip,
  });

  res.status(201).json({
    success: true,
    message: "Workspace created successfully",
    workspace,
  });
});

/* GET ALL USER WORKSPACES */
export const getUserWorkspaces = catchAsyncError(async (req, res, next) => {
  const workspaces = await Workspace.find({
    "members.user": req.user.id,
    isDeleted: false,
  })
    .populate("owner", "name email")
    .sort({ createdAt: -1 });

  // ACTIVITY LOG
  await createActivityLog({
    user: req.user.id,
    action: "WORKSPACE_LIST_VIEWED",
    entityType: "Workspace",
    entityId: null,
    metadata: {
      totalWorkspaces: workspaces.length,
    },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    count: workspaces.length,
    workspaces,
  });
});

// GET SINGLE WORKSPACE
export const getWorkspaceById = catchAsyncError(async (req, res, next) => {
  const { workspaceId } = req.params;

  const workspace = await Workspace.findOne({
    _id: workspaceId,
    "members.user": req.user.id,
    isDeleted: false,
  })
    .populate("members.user", "name email avatar")
    .populate("owner", "name email");

  if (!workspace) {
    return next(new ErrorHandler("Workspace not found or access denied", 404));
  }

  // ACTIVITY LOG
  await createActivityLog({
    user: req.user.id,
    action: "WORKSPACE_VIEWED",
    entityType: "Workspace",
    entityId: workspace._id,
    workspace: workspace._id,
    metadata: {
      workspaceName: workspace.name,
    },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    workspace,
  });
});

/* UPDATE WORKSPACE */
export const updateWorkspace = catchAsyncError(async (req, res, next) => {
  const { workspaceId } = req.params;
  const { name, description } = req.body;

  const workspace = await Workspace.findOne({
    _id: workspaceId,
    "members.user": req.user.id,
    isDeleted: false,
  });

  if (!workspace) {
    return next(new ErrorHandler("Workspace not found", 404));
  }

  // Check role
  const member = workspace.members.find(
    (m) => m.user.toString() === req.user.id.toString(),
  );

  if (member.role === "member") {
    return next(
      new ErrorHandler("Access denied. Only admin/owner can update", 403),
    );
  }

  if (name) workspace.name = name;
  if (description) workspace.description = description;

  await workspace.save();

  // Create Notification
  const recipients = workspace.members.map((m) => m.user);

  await Promise.all(
    recipients.map((userId) =>
      createNotification({
        recipient: userId,
        sender: req.user.id,
        type: "WORKSPACE_UPDATED",
        title: "Workspace Updated",
        message: `${workspace.name} workspace details were updated`,
        entityId: workspaceId,
        entityType: "Workspace",
      }),
    ),
  );

  // ACTIVITY LOG
  await createActivityLog({
    user: req.user.id,
    action: "WORKSPACE_UPDATED",
    entityType: "Workspace",
    entityId: workspace._id,
    workspace: workspace._id,
    metadata: {
      updatedFields: {
        name: name || undefined,
        description: description || undefined,
      },
    },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Workspace updated successfully",
    workspace,
  });
});

/* DELETE WORKSPACE */
export const deleteWorkspace = catchAsyncError(async (req, res, next) => {
  const { workspaceId } = req.params;

  const workspace = await Workspace.findById(workspaceId);

  if (!workspace) {
    return next(new ErrorHandler("Workspace not found", 404));
  }

  if (workspace.owner.toString() !== req.user.id.toString()) {
    return next(new ErrorHandler("Only owner can delete workspace", 403));
  }

  // Soft delete
  workspace.isDeleted = true;
  await workspace.save();

  // Notify all members about deletion
  const recipients = workspace.members.map((m) => m.user);

  await Promise.all(
    recipients.map((userId) =>
      createNotification({
        recipient: userId,
        sender: req.user.id,
        type: "WORKSPACE_DELETED",
        title: "Workspace Deleted",
        message: `${workspace.name} workspace has been deleted`,
        entityId: workspaceId,
        entityType: "Workspace",
      }),
    ),
  );

  // ACTIVITY LOG (CRITICAL ACTION)
  await createActivityLog({
    user: req.user.id,
    action: "WORKSPACE_DELETED",
    entityType: "Workspace",
    entityId: workspace._id,
    workspace: workspace._id,
    metadata: {
      workspaceName: workspace.name,
      deletionType: "soft_delete",
    },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Workspace deleted successfully",
  });
});


/* REMOVE MEMBER */
export const removeMember = catchAsyncError(async (req, res, next) => {
  const { workspaceId, memberId } = req.params;

  const workspace = await Workspace.findById(workspaceId);

  if (!workspace || workspace.isDeleted) {
    return next(new ErrorHandler("Workspace not found", 404));
  }

  // Check current user membership
  const currentUserMember = workspace.members.find(
    (m) => m.user.toString() === req.user.id.toString(),
  );

  if (!currentUserMember) {
    return next(new ErrorHandler("Access denied", 403));
  }

  // Find target member
  const targetMember = workspace.members.find(
    (m) => m.user.toString() === memberId,
  );

  if (!targetMember) {
    return next(new ErrorHandler("Member not found", 404));
  }

  // Cannot remove owner
  if (targetMember.role === "owner") {
    return next(new ErrorHandler("Owner cannot be removed", 400));
  }

  // Role-based restrictions
  if (currentUserMember.role === "admin") {
    if (targetMember.role !== "member") {
      return next(new ErrorHandler("Admins can only remove members", 403));
    }
  }

  if (currentUserMember.role === "member") {
    return next(new ErrorHandler("Access denied", 403));
  }

  // Remove member
  workspace.members = workspace.members.filter(
    (m) => m.user.toString() !== memberId,
  );

  await workspace.save();

  // for notification
  await createNotification({
    recipient: memberId,
    sender: req.user.id,
    type: "MEMBER_REMOVED",
    title: "Removed from Workspace",
    message: `You have been removed from ${workspace.name}`,
    entityId: workspaceId,
    entityType: "Workspace",
  });

  // ACTIVITY LOG
  await createActivityLog({
    user: req.user.id,
    action: "MEMBER_REMOVED",
    entityType: "WorkspaceMember",
    entityId: memberId,
    workspace: workspace._id,
    metadata: {
      removedUserId: memberId,
      workspaceName: workspace.name,
    },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Member removed successfully",
  });
});



/* UPDATE MEMBER ROLE */
export const updateMemberRole = catchAsyncError(async (req, res, next) => {
  const { workspaceId, memberId } = req.params;
  const { role } = req.body;

  if (!["admin", "member"].includes(role)) {
    return next(
      new ErrorHandler("Role must be either 'admin' or 'member'", 400),
    );
  }

  const workspace = await Workspace.findById(workspaceId);

  if (!workspace || workspace.isDeleted) {
    return next(new ErrorHandler("Workspace not found", 404));
  }

  // Current user must be owner
  const currentUserMember = workspace.members.find(
    (m) => m.user.toString() === req.user.id.toString(),
  );

  if (!currentUserMember || currentUserMember.role !== "owner") {
    return next(new ErrorHandler("Only owner can update member roles", 403));
  }

  const targetMember = workspace.members.find(
    (m) => m.user.toString() === memberId,
  );

  if (!targetMember) {
    return next(new ErrorHandler("Member not found", 404));
  }

  if (targetMember.role === "owner") {
    return next(new ErrorHandler("Owner role cannot be modified", 400));
  }

  targetMember.role = role;

  await workspace.save();

  // Notify role updated user
  await createNotification({
    recipient: memberId,
    sender: req.user.id,
    type: "ROLE_UPDATED",
    title: "Role Updated",
    message: `Your role in ${workspace.name} has been changed to ${role}`,
    entityId: workspaceId,
    entityType: "Workspace",
  });

  // ACTIVITY LOG (ROLE CHANGE = SENSITIVE ACTION)
  await createActivityLog({
    user: req.user.id,
    action: "MEMBER_ROLE_UPDATED",
    entityType: "WorkspaceMember",
    entityId: memberId,
    workspace: workspace._id,
    metadata: {
      newRole: role,
      workspaceName: workspace.name,
    },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Member role updated successfully",
  });
});