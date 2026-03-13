import { useEffect, useState, useCallback } from "react";
import io from "socket.io-client";

const SOCKET_URL = "http://localhost:3000";

let socket = null;

export const useSocket = (boardId, onTaskUpdate) => {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!socket) {
      socket = io(SOCKET_URL, {
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5,
        transports: ["websocket", "polling"],
      });

      socket.on("connect", () => {
        console.log("✅ Socket connected:", socket.id);
        setIsConnected(true);
      });

      socket.on("disconnect", () => {
        console.log("❌ Socket disconnected");
        setIsConnected(false);
      });

      socket.on("connect_error", (error) => {
        console.log("⚠️ Socket connection error:", error);
      });
    }

    // Join board room
    if (boardId && socket) {
      console.log("🔄 Joining board room:", boardId);
      socket.emit("join-board", { boardId });
    }

    // Listen for task updates
    if (onTaskUpdate && socket) {
      socket.off("task-moved");
      socket.off("task-deleted");
      socket.off("task-assigned");
      socket.off("task-created");
      socket.off("task-updated");

      socket.on("task-moved", (data) => {
        console.log("📍 Task moved:", data);
        onTaskUpdate({ type: "moved", data });
      });

      socket.on("task-deleted", (data) => {
        console.log("🗑️ Task deleted:", data);
        onTaskUpdate({ type: "deleted", data });
      });

      socket.on("task-assigned", (data) => {
        console.log("👤 Task assigned:", data);
        onTaskUpdate({ type: "assigned", data });
      });

      socket.on("task-created", (data) => {
        console.log("✨ Task created:", data);
        onTaskUpdate({ type: "created", data });
      });

      socket.on("task-updated", (data) => {
        console.log("✏️ Task updated:", data);
        onTaskUpdate({ type: "updated", data });
      });
    }

    return () => {
      if (boardId && socket) {
        socket.emit("leave-board", { boardId });
      }
    };
  }, [boardId, onTaskUpdate]);

  const emitTaskMove = useCallback(
    (taskId, newStatus, boardId) => {
      if (socket && isConnected) {
        socket.emit("move-task", { taskId, newStatus, boardId });
      }
    },
    [isConnected],
  );

  const emitTaskDelete = useCallback(
    (taskId, boardId) => {
      if (socket && isConnected) {
        socket.emit("delete-task", { taskId, boardId });
      }
    },
    [isConnected],
  );

  const emitTaskAssign = useCallback(
    (taskId, userId, boardId) => {
      if (socket && isConnected) {
        socket.emit("assign-task", { taskId, userId, boardId });
      }
    },
    [isConnected],
  );

  const emitTaskCreate = useCallback(
    (task, boardId) => {
      if (socket && isConnected) {
        socket.emit("create-task", { task, boardId });
      }
    },
    [isConnected],
  );

  const emitTaskUpdate = useCallback(
    (taskId, updates, boardId) => {
      if (socket && isConnected) {
        socket.emit("update-task", { taskId, updates, boardId });
      }
    },
    [isConnected],
  );

  return {
    isConnected,
    emitTaskMove,
    emitTaskDelete,
    emitTaskAssign,
    emitTaskCreate,
    emitTaskUpdate,
  };
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
