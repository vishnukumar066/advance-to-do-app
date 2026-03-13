import ErrorHandler from "../middlewares/error.js";
import { catchAsyncError } from "../utils/catchAsyncError.js";
import { User } from "../models/userModel.js";
import { Workspace } from "../models/workspaceModel.js";
import { WorkspaceInvitation } from "../models/workspaceInvitationModel.js";
import { createNotification } from "../services/notificationService.js";
import { createActivityLog } from "../services/activityLogService.js";

//Send Invitation (Owner/Admin)
export const inviteMember = catchAsyncError(async (req, res, next) => {
  const { workspaceId } = req.params;
  const { email, role = "member" } = req.body;

  const workspace = await Workspace.findById(workspaceId);
  if (!workspace || workspace.isDeleted) {
    return next(new ErrorHandler("Workspace not found", 404));
  }

  // Check inviter permission
  const inviter = workspace.members.find(
    (m) => m.user.toString() === req.user.id.toString(),
  );

  if (!inviter || inviter.role === "member") {
    return next(new ErrorHandler("Access denied", 403));
  }

  // Find user by email
  const user = await User.findOne({ email });
  if (!user) {
    return next(new ErrorHandler("User not registered", 404));
  }

  // Prevent duplicate pending invite
  const existingInvite = await WorkspaceInvitation.findOne({
    workspace: workspaceId,
    invitedUser: user._id,
    status: "pending",
  });

  if (existingInvite) {
    return next(new ErrorHandler("Invitation already pending", 400));
  }

  await WorkspaceInvitation.create({
    workspace: workspaceId,
    invitedUser: user._id,
    invitedBy: req.user.id,
    role,
  });


  // for notification
  await createNotification({
    recipient: user._id, // invited user
    sender: req.user.id,
    type: "INVITATION_RECEIVED",
    title: "Workspace Invitation",
    message: "You have been invited to a workspace",
    entityId: workspace._id,
    entityType: "Workspace",
  });

  // Activity Log (PRODUCTION)
  await createActivityLog({
    user: req.user.id,
    action: "INVITE_MEMBER",
    description: `Invited ${user.email} to workspace ${workspace.name}`,
    workspace: workspace._id,
    entityId: workspace._id,
    entityType: "WorkspaceInvitation",
    metadata: { role },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Invitation sent successfully",
  });
});

// Get My Invitations (Notification API)
export const getMyInvitations = catchAsyncError(async (req, res) => {
  const invitations = await WorkspaceInvitation.find({
    invitedUser: req.user.id,
    status: "pending",
  })
    .populate("workspace", "name")
    .populate("invitedBy", "name email");

  res.status(200).json({
    success: true,
    invitations,
  });
});

// Accept Invitation
export const acceptInvitation = catchAsyncError(async (req, res, next) => {
  const { invitationId } = req.params;

  const invitation = await WorkspaceInvitation.findById(invitationId);

  if (!invitation) {
    return next(new ErrorHandler("Invitation not found", 404));
  }

  // Ensure correct user is accepting
  if (invitation.invitedUser.toString() !== req.user.id.toString()) {
    return next(new ErrorHandler("Unauthorized action", 403));
  }

  if (invitation.status !== "pending") {
    return next(new ErrorHandler("Invitation already processed", 400));
  }

  if (invitation.expiresAt < Date.now()) {
    invitation.status = "expired";
    await invitation.save();
    return next(new ErrorHandler("Invitation expired", 400));
  }

  const workspace = await Workspace.findById(invitation.workspace);

  if (!workspace) {
    return next(new ErrorHandler("Workspace not found", 404));
  }

  // 🔒 Prevent duplicate member entry
  const alreadyMember = workspace.members.some(
    (m) => m.user.toString() === invitation.invitedUser.toString(),
  );

  if (!alreadyMember) {
    workspace.members.push({
      user: req.user.id,
      role: invitation.role,
      invitedBy: invitation.invitedBy,
    });

    await workspace.save();
  }

  invitation.status = "accepted";
  await invitation.save();

  // For Notification
  await createNotification({
    recipient: invitation.invitedBy,
    sender: req.user.id,
    type: "INVITATION_ACCEPTED",
    title: "Invitation Accepted",
    message: "User accepted your workspace invitation",
    entityId: invitation.workspace,
    entityType: "Workspace",
  });

  // Activity Log
  await createActivityLog({
    user: req.user.id,
    action: "ACCEPT_INVITATION",
    description: "Accepted workspace invitation",
    workspace: invitation.workspace,
    entityId: invitation._id,
    entityType: "WorkspaceInvitation",
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "You are now part of the workspace",
  });
});

// Reject Invitation (with reason)
export const rejectInvitation = catchAsyncError(async (req, res, next) => {
  const { invitationId } = req.params;
  const { reason } = req.body;

  const invitation = await WorkspaceInvitation.findById(invitationId);

  if (!invitation || invitation.status !== "pending") {
    return next(new ErrorHandler("Invalid invitation", 400));
  }

  invitation.status = "rejected";
  invitation.rejectionReason = reason || "No reason provided";

  await invitation.save();

  //For Notification
  await createNotification({
    recipient: invitation.invitedBy,
    sender: req.user.id,
    type: "INVITATION_REJECTED",
    title: "Invitation Rejected",
    message: "User rejected your workspace invitation",
    entityId: invitation.workspace,
    entityType: "Workspace",
  });

  // Activity Log (AUDIT TRAIL)
  await createActivityLog({
    user: req.user.id,
    action: "REJECT_INVITATION",
    description: `Rejected workspace invitation. Reason: ${reason || "No reason"}`,
    workspace: invitation.workspace,
    entityId: invitation._id,
    entityType: "WorkspaceInvitation",
    metadata: { reason },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Invitation rejected",
  });
});
