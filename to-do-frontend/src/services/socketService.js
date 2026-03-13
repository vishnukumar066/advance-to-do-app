import io from "socket.io-client";
import { store } from "../app/store";

let socket = null;

export const initSocket = () => {
  if (socket) return socket;

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = localStorage.getItem("token");

  socket = io(apiUrl, {
    auth: {
      token,
    },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  });

  // Connection events
  socket.on("connect", () => {
    console.log("Socket connected:", socket.id);
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected");
  });

  socket.on("connect_error", (error) => {
    console.error("Socket connection error:", error);
  });

  // Task events
  socket.on("task:created", (task) => {
    console.log("Task created:", task);
    // Dispatch Redux action
    store.dispatch({
      type: "task/taskCreated",
      payload: task,
    });
  });

  socket.on("task:updated", (task) => {
    console.log("Task updated:", task);
    store.dispatch({
      type: "task/taskUpdated",
      payload: task,
    });
  });

  socket.on("task:deleted", (taskId) => {
    console.log("Task deleted:", taskId);
    store.dispatch({
      type: "task/taskDeleted",
      payload: taskId,
    });
  });

  socket.on("task:moved", (data) => {
    console.log("Task moved:", data);
    // Update task position in Kanban
    store.dispatch({
      type: "task/taskMoved",
      payload: data,
    });
  });

  // Board events
  socket.on("board:updated", (board) => {
    console.log("Board updated:", board);
    store.dispatch({
      type: "board/boardUpdated",
      payload: board,
    });
  });

  // Notification events
  socket.on("notification:new", (notification) => {
    console.log("New notification:", notification);
    store.dispatch({
      type: "notification/notificationReceived",
      payload: notification,
    });
  });

  // Member activity events
  socket.on("member:joined", (member) => {
    console.log("Member joined:", member);
    store.dispatch({
      type: "workspace/memberJoined",
      payload: member,
    });
  });

  socket.on("member:left", (memberId) => {
    console.log("Member left:", memberId);
    store.dispatch({
      type: "workspace/memberLeft",
      payload: memberId,
    });
  });

  // Activity log events
  socket.on("activity:logged", (activity) => {
    console.log("Activity logged:", activity);
    store.dispatch({
      type: "activity/activityLogged",
      payload: activity,
    });
  });

  return socket;
};

export const getSocket = () => {
  if (!socket) {
    return initSocket();
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// Socket event emitters for tasks
export const emitTaskCreated = (task) => {
  getSocket().emit("task:create", task);
};

export const emitTaskUpdated = (task) => {
  getSocket().emit("task:update", task);
};

export const emitTaskDeleted = (taskId) => {
  getSocket().emit("task:delete", taskId);
};

export const emitTaskMoved = (taskId, newStatus, newPosition, boardId) => {
  getSocket().emit("task:move", {
    taskId,
    newStatus,
    newPosition,
    boardId,
  });
};

// Socket event emitters for board
export const emitBoardUpdated = (board) => {
  getSocket().emit("board:update", board);
};

// Socket event emitters for workspace
export const emitJoinWorkspace = (workspaceId) => {
  getSocket().emit("workspace:join", workspaceId);
};

export const emitLeaveWorkspace = (workspaceId) => {
  getSocket().emit("workspace:leave", workspaceId);
};

// Socket subscriptions for real-time room updates
export const subscribeToWorkspace = (workspaceId) => {
  getSocket().emit("workspace:subscribe", workspaceId);
};

export const unsubscribeFromWorkspace = (workspaceId) => {
  getSocket().emit("workspace:unsubscribe", workspaceId);
};

export const subscribeToBoard = (boardId) => {
  getSocket().emit("board:subscribe", boardId);
};

export const unsubscribeFromBoard = (boardId) => {
  getSocket().emit("board:unsubscribe", boardId);
};
