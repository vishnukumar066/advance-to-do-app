import { catchAsyncError } from "../utils/catchAsyncError.js";
import ErrorHandler from "../middlewares/error.js";
import { Workspace } from "../models/workspaceModel.js";
import { Board } from "../models/boardModel.js";
import { Task } from "../models/taskModel.js";
import { createNotification } from "../services/notificationService.js";
import { createActivityLog } from "../services/activityLogService.js";

const checkBoardAccess = async (boardId, userId) => {
  const board = await Board.findById(boardId);
  if (!board || board.isArchived) return null;

  const workspace = await Workspace.findById(board.workspace);
  const member = workspace.members.find(
    (m) => m.user.toString() === userId.toString(),
  );

  if (!member) return null;

  return { board, workspace, role: member.role };
};

// Create Task
export const createTask = catchAsyncError(async (req, res, next) => {
  const { boardId } = req.params;
  const { title, description, priority, dueDate } = req.body;

  if (!title) {
    return next(new ErrorHandler("Task title is required", 400));
  }

  const access = await checkBoardAccess(boardId, req.user.id);

  if (!access) {
    return next(new ErrorHandler("Access denied", 403));
  }

  const task = await Task.create({
    title,
    description,
    priority,
    dueDate,
    board: access.board._id,
    workspace: access.workspace._id,
    createdBy: req.user.id,
  });

  //For Notification
  await createNotification({
    recipient: req.user.id,
    sender: req.user.id,
    type: "TASK_CREATED",
    title: "Task Created",
    message: `Task "${task.title}" has been created`,
    entityId: task._id,
    entityType: "Task",
  });

  // Activity Log (AUDIT TRAIL)
  await createActivityLog({
    user: req.user.id,
    action: "TASK_CREATED",
    entityType: "Task",
    entityId: task._id,
    workspace: access.workspace._id,
    board: access.board._id,
    metadata: {
      title: task.title,
      priority: task.priority,
    },
    ipAddress: req.ip,
  });

  res.status(201).json({
    success: true,
    task,
  });
});

// get all task of a board
export const getBoardTasks = catchAsyncError(async (req, res, next) => {
  const { boardId } = req.params;

  const access = await checkBoardAccess(boardId, req.user.id);

  if (!access) {
    return next(new ErrorHandler("Access denied", 403));
  }

  const tasks = await Task.find({
    board: boardId,
    isArchived: false,
  }).sort({ position: 1 });

  res.status(200).json({
    success: true,
    count: tasks.length,
    tasks,
  });
});

// update task
export const updateTask = catchAsyncError(async (req, res, next) => {
  const { taskId } = req.params;
  const { title, description, priority, dueDate } = req.body;

  const task = await Task.findById(taskId);

  if (!task || task.isArchived) {
    return next(new ErrorHandler("Task not found", 404));
  }

  const access = await checkBoardAccess(task.board, req.user.id);

  if (!access) {
    return next(new ErrorHandler("Access denied", 403));
  }

  const { role } = access;

  //RBAC LOGIC START (VERY IMPORTANT)
  const isCreator = task.createdBy.toString() === req.user.id.toString();

  const isAssigned = task.assignedTo.some(
    (userId) => userId.toString() === req.user.id.toString(),
  );

  // Member restrictions
  if (role === "member" && !isCreator && !isAssigned) {
    return next(
      new ErrorHandler(
        "Members can only update their own or assigned tasks",
        403,
      ),
    );
  }

  //Safe field updates (no mass assignment)
  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate;

  await task.save();

  // For notification
  await createNotification({
    recipient: task.createdBy,
    sender: req.user.id,
    type: "TASK_UPDATED",
    title: "Task Updated",
    message: `Task "${task.title}" was updated`,
    entityId: task._id,
    entityType: "Task",
  });

  // Activity Log
  await createActivityLog({
    user: req.user.id,
    action: "TASK_UPDATED",
    entityType: "Task",
    entityId: task._id,
    workspace: access.workspace._id,
    board: access.board._id,
    metadata: {
      updatedFields: { title, description, priority, dueDate },
    },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Task updated successfully",
    task,
  });
});

//move task (drag and drop)
export const moveTask = catchAsyncError(async (req, res, next) => {
  const { taskId } = req.params;
  const { status, position } = req.body;

  const task = await Task.findById(taskId);

  if (!task || task.isArchived) {
    return next(new ErrorHandler("Task not found", 404));
  }

  const access = await checkBoardAccess(task.board, req.user.id);

  if (!access) {
    return next(new ErrorHandler("Access denied", 403));
  }

  if (status) task.status = status;
  if (position !== undefined) task.position = position;

  await task.save();

  // Activity Log (Drag & Drop tracking)
  await createActivityLog({
    user: req.user.id,
    action: "TASK_MOVED",
    entityType: "Task",
    entityId: task._id,
    workspace: access.workspace._id,
    board: access.board._id,
    metadata: {
      newStatus: status,
      newPosition: position,
    },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    task,
  });
});

// delete task
export const archiveTask = catchAsyncError(async (req, res, next) => {
  const { taskId } = req.params;

  const task = await Task.findById(taskId);

  if (!task) {
    return next(new ErrorHandler("Task not found", 404));
  }

  const access = await checkBoardAccess(task.board, req.user.id);

  if (!access) {
    return next(new ErrorHandler("Access denied", 403));
  }

  task.isArchived = true;
  await task.save();

  // For notification
  await createNotification({
    recipient: task.createdBy,
    sender: req.user.id,
    type: "TASK_DELETED",
    title: "Task Deleted",
    message: `Task "${task.title}" was deleted`,
    entityId: task._id,
    entityType: "Task",
  });

  // Activity Log
  await createActivityLog({
    user: req.user.id,
    action: "TASK_ARCHIVED",
    entityType: "Task",
    entityId: task._id,
    workspace: access.workspace._id,
    board: access.board._id,
    metadata: {
      title: task.title,
    },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Task archived / delete successfully",
  });
});


// Assign Task (Add user to assignedTo array)
export const assignTask = catchAsyncError(async (req, res, next) => {
  const { taskId } = req.params;
  const { userId } = req.body; // user to assign

  if (!userId) {
    return next(new ErrorHandler("UserId is required for assignment", 400));
  }

  const task = await Task.findById(taskId);

  if (!task || task.isArchived) {
    return next(new ErrorHandler("Task not found", 404));
  }

  // Check board + workspace access (your existing logic)
  const access = await checkBoardAccess(task.board, req.user.id);

  if (!access) {
    return next(new ErrorHandler("Access denied", 403));
  }

  const { role, workspace } = access;

  // RBAC RULES (Production Level)
  // member can assign only if he is creator or already assigned
  const isCreator = task.createdBy.toString() === req.user.id.toString();
  const isAlreadyAssignedToRequester = task.assignedTo?.some(
    (id) => id.toString() === req.user.id.toString(),
  );

  if (role === "member" && !isCreator && !isAlreadyAssignedToRequester) {
    return next(
      new ErrorHandler(
        "Members can only assign tasks they created or are assigned to",
        403,
      ),
    );
  }

  // Check if user exists in workspace (VERY IMPORTANT)
  const isWorkspaceMember = workspace.members.some(
    (m) => m.user.toString() === userId.toString(),
  );

  if (!isWorkspaceMember) {
    return next(
      new ErrorHandler("User is not a member of this workspace", 400),
    );
  }

  // Prevent duplicate assignment
  const alreadyAssigned = task.assignedTo?.some(
    (id) => id.toString() === userId.toString(),
  );

  if (alreadyAssigned) {
    return next(new ErrorHandler("User already assigned to this task", 400));
  }

  // Assign user
  if (!task.assignedTo) {
    task.assignedTo = [];
  }

  task.assignedTo.push(userId);
  await task.save();

  // CREATE NOTIFICATION
  await createNotification({
    recipient: userId,
    sender: req.user.id,
    type: "TASK_ASSIGNED",
    title: "New Task Assigned",
    message: `You have been assigned a task: ${task.title}`,
    entityId: task._id,
    entityType: "Task",
  });

  // Activity Log (Assignment tracking)
  await createActivityLog({
    user: req.user.id,
    action: "TASK_ASSIGNED",
    entityType: "Task",
    entityId: task._id,
    workspace: workspace._id,
    board: task.board,
    metadata: {
      assignedTo: userId,
      taskTitle: task.title,
    },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Task assigned successfully",
    task,
  });
});



// Remove Assigned User from Task
export const removeAssignee = catchAsyncError(async (req, res, next) => {
  const { taskId, userId } = req.params;

  const task = await Task.findById(taskId);

  if (!task || task.isArchived) {
    return next(new ErrorHandler("Task not found", 404));
  }

  const access = await checkBoardAccess(task.board, req.user.id);

  if (!access) {
    return next(new ErrorHandler("Access denied", 403));
  }

  // Check if user is actually assigned
  const isAssigned = task.assignedTo?.some(
    (id) => id.toString() === userId.toString(),
  );

  if (!isAssigned) {
    return next(new ErrorHandler("User is not assigned to this task", 400));
  }

  task.assignedTo = task.assignedTo.filter(
    (id) => id.toString() !== userId.toString(),
  );

  await task.save();

  // CREATE NOTIFICATION
  await createNotification({
    recipient: userId,
    sender: req.user.id,
    type: "TASK_UPDATE",
    title: "Removed From Task Assigned",
    message: `You have been remove from task assigned: ${task.title}`,
    entityId: task._id,
    entityType: "Task",
  });

  // Activity Log
  await logActivity({
    user: req.user.id,
    action: "TASK_ASSIGNEE_REMOVED",
    entityType: "Task",
    entityId: task._id,
    workspace: access.workspace._id,
    board: task.board,
    metadata: {
      removedUser: userId,
      taskTitle: task.title,
    },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "User removed from task successfully",
    task,
  });
});
