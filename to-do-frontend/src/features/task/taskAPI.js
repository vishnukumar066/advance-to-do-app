import { ENDPOINTS } from "../../api/endpoints";
import API from "../../api/axios";

export const createTaskAPI = async ({ boardId, data }) => {
  const res = await API.post(ENDPOINTS.TASK.CREATE(boardId), data);
  return res.data;
};

export const getTasksByBoardAPI = async (boardId) => {
  console.log("🔄 Fetching tasks for board:", boardId);
  const res = await API.get(ENDPOINTS.TASK.GET_BY_BOARD(boardId));
  console.log("📦 Raw API response:", res);
  console.log("📦 API response data:", res.data);

  // Handle both raw array and wrapped response
  const tasks = Array.isArray(res.data)
    ? res.data
    : res.data?.data || res.data?.tasks || [];

  console.log("✅ Processed tasks:", tasks);
  return tasks;
};

export const updateTaskAPI = async ({ taskId, data }) => {
  const res = await API.put(ENDPOINTS.TASK.UPDATE(taskId), data);
  return res.data;
};

export const moveTaskAPI = async ({ taskId, data }) => {
  const res = await API.patch(ENDPOINTS.TASK.MOVE(taskId), data);
  return res.data;
};

export const deleteTaskAPI = async (taskId) => {
  const res = await API.delete(ENDPOINTS.TASK.DELETE(taskId));
  return res.data;
};

export const assignTaskAPI = async ({ taskId, data }) => {
  const res = await API.patch(ENDPOINTS.TASK.ASSIGN(taskId), data);
  return res.data;
};

export const removeAssigneeAPI = async ({ taskId, userId }) => {
  const res = await API.patch(ENDPOINTS.TASK.REMOVE_ASSIGNEE(taskId, userId));
  return res.data;
};
