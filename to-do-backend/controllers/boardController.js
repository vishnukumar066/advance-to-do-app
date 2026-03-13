import ErrorHandler from "../middlewares/error.js";
import { Board } from "../models/boardModel.js";
import { Workspace } from "../models/workspaceModel.js";
import { createActivityLog } from "../services/activityLogService.js";
import { createNotification } from "../services/notificationService.js";
import { catchAsyncError } from "../utils/catchAsyncError.js";

//Helper: Check workspace role
const getUserWorkspaceRole = (workspace, userId) => {
  const member = workspace.members.find(
    (m) => m.user.toString() === userId.toString(),
  );
  return member ? member.role : null;
};

// for getting notification recipients
const getWorkspaceRecipients = (workspace, excludeUserId = null) => {
  return workspace.members
    .map((m) => m.user.toString())
    .filter((id) => (excludeUserId ? id !== excludeUserId.toString() : true));
};

// Create Board (Owner/Admin only)
export const createBoard = catchAsyncError(async (req, res, next) => {
  const { workspaceId } = req.params;
  const { name, description, color } = req.body;

  if (!name) {
    return next(new ErrorHandler("Board name is required", 400));
  }

  const workspace = await Workspace.findById(workspaceId);

  if (!workspace || workspace.isDeleted) {
    return next(new ErrorHandler("Workspace not found", 404));
  }

  const role = getUserWorkspaceRole(workspace, req.user.id);

  if (!role) {
    return next(new ErrorHandler("Access denied: Not a workspace member", 403));
  }

  if (role === "member") {
    return next(new ErrorHandler("Only owner or admin can create boards", 403));
  }

  const board = await Board.create({
    name,
    description,
    color,
    workspace: workspaceId,
    createdBy: req.user.id,
  });

  // Notify all workspace members (except creator)
  const recipients = getWorkspaceRecipients(workspace, req.user.id);

  await Promise.all(
    recipients.map((userId) =>
      createNotification({
        recipient: userId,
        sender: req.user.id,
        type: "BOARD_CREATED",
        title: "New Board Created",
        message: `${board.name} board has been created`,
        entityId: board._id,
        entityType: "Board",
      }),
    ),
  );

  // To store activityLog
  await createActivityLog({
    user: req.user.id, 
    action: "BOARD_CREATED",
    entityType: "Board",
    entityId: board._id,
    workspace: workspaceId,
    board: board._id, // recommended for board-level filtering
    ipAddress: req.ip, // production audit
    metadata: {
      boardName: board.name,
      createdByRole: role,
    },
  });

  res.status(201).json({
    success: true,
    message: "Board created successfully",
    board,
  });
});

// Get All Boards of a Workspace (All members)
export const getWorkspaceBoards = catchAsyncError(async (req, res, next) => {
  const { workspaceId } = req.params;

  const workspace = await Workspace.findById(workspaceId);

  if (!workspace || workspace.isDeleted) {
    return next(new ErrorHandler("Workspace not found", 404));
  }

  const role = getUserWorkspaceRole(workspace, req.user.id);

  if (!role) {
    return next(new ErrorHandler("Access denied", 403));
  }

  const boards = await Board.find({
    workspace: workspaceId,
    isArchived: false,
  }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: boards.length,
    boards,
  });
});

// Get Single Board
export const getSingleBoard = catchAsyncError(async (req, res, next) => {
  const { boardId } = req.params;

  const board = await Board.findById(boardId).populate(
    "createdBy",
    "name email",
  );

  if (!board || board.isArchived) {
    return next(new ErrorHandler("Board not found", 404));
  }

  const workspace = await Workspace.findById(board.workspace);

  const role = getUserWorkspaceRole(workspace, req.user.id);

  if (!role) {
    return next(new ErrorHandler("Access denied", 403));
  }

  res.status(200).json({
    success: true,
    board,
  });
});

//Update Board (Owner/Admin)
export const updateBoard = catchAsyncError(async (req, res, next) => {
  const { boardId } = req.params;
  const { name, description, color } = req.body;

  const board = await Board.findById(boardId);

  if (!board || board.isArchived) {
    return next(new ErrorHandler("Board not found", 404));
  }

  const workspace = await Workspace.findById(board.workspace);

  const role = getUserWorkspaceRole(workspace, req.user.id);

  if (role === "member" || !role) {
    return next(new ErrorHandler("Only owner or admin can update board", 403));
  }

  if (name) board.name = name;
  if (description !== undefined) board.description = description;
  if (color) board.color = color;

  await board.save();

  // Notify workspace members about board update
  const recipients = getWorkspaceRecipients(workspace, req.user.id);

  await Promise.all(
    recipients.map((userId) =>
      createNotification({
        recipient: userId,
        sender: req.user.id,
        type: "BOARD_UPDATED",
        title: "Board Updated",
        message: `${board.name} board details were updated`,
        entityId: board._id,
        entityType: "Board",
      }),
    ),
  );

  // activity log
 await createActivityLog({
   user: req.user.id,
   action: "BOARD_UPDATED",
   entityType: "Board",
   entityId: board._id,
   workspace: workspace._id,
   board: board._id,
   ipAddress: req.ip,
   metadata: {
     boardName: board.name,
     updatedFields: {
       nameChanged: name !== undefined,
       descriptionChanged: description !== undefined,
       colorChanged: color !== undefined,
     },
   },
 });

  res.status(200).json({
    success: true,
    message: "Board updated successfully",
    board,
  });
});

//Archive Board (Soft Delete)
export const archiveBoard = catchAsyncError(async (req, res, next) => {
  const { boardId } = req.params;

  const board = await Board.findById(boardId);

  if (!board || board.isArchived) {
    return next(new ErrorHandler("Board not found", 404));
  }

  const workspace = await Workspace.findById(board.workspace);

  const role = getUserWorkspaceRole(workspace, req.user.id);

  if (role === "member" || !role) {
    return next(new ErrorHandler("Only owner or admin can archive board", 403));
  }

  board.isArchived = true;
  await board.save();

  // Notify workspace members about board archival
  const recipients = getWorkspaceRecipients(workspace, req.user.id);

  await Promise.all(
    recipients.map((userId) =>
      createNotification({
        recipient: userId,
        sender: req.user.id,
        type: "BOARD_ARCHIVED",
        title: "Board Archived",
        message: `${board.name} board has been archived`,
        entityId: board._id,
        entityType: "Board",
      }),
    ),
  );

  //activity log
 await createActivityLog({
   user: req.user.id, // FIX: must be "user"
   action: "BOARD_ARCHIVED",
   entityType: "Board",
   entityId: board._id,
   workspace: workspace._id,
   board: board._id,
   ipAddress: req.ip,
   metadata: {
     boardName: board.name,
     archivedByRole: role,
     isArchived: true,
   },
 });


  res.status(200).json({
    success: true,
    message: "Board archived successfully",
  });
});
