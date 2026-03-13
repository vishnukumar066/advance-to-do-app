import express from "express";
import { acceptInvitation, getMyInvitations, inviteMember, rejectInvitation } from "../controllers/workspaceInvitationController.js";
import { isAuthenticated } from "../middlewares/auth.js";

const workspaceInvitationRouter = express.Router();

//Send invite (Owner/Admin)
workspaceInvitationRouter.post(
  "/:workspaceId/invite",
  isAuthenticated,
  inviteMember,
);

//Notification (My Invitations)
workspaceInvitationRouter.get(
  "/my-invitations",
  isAuthenticated,
  getMyInvitations,
);

//Accept Invitation
workspaceInvitationRouter.put(
  "/accept/:invitationId",
  isAuthenticated,
  acceptInvitation,
);

//Reject Invitation
workspaceInvitationRouter.put(
  "/reject/:invitationId",
  isAuthenticated,
  rejectInvitation,
);

export default workspaceInvitationRouter;
