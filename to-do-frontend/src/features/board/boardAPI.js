import { ENDPOINTS } from "../../api/endpoints";
import API from "../../api/axios";

export const createBoardAPI = async ({ workspaceId, data }) => {
  const res = await API.post(ENDPOINTS.BOARD.CREATE(workspaceId), data);
  return res.data;
};

export const getBoardsByWorkspaceAPI = async (workspaceId) => {
  console.log("🔄 Fetching boards for workspace:", workspaceId);
  const res = await API.get(ENDPOINTS.BOARD.GET_BY_WORKSPACE(workspaceId));
  console.log("📦 Raw API response:", res);
  console.log("📦 API response data:", res.data);

  // Handle both raw array and wrapped response
  const boards = Array.isArray(res.data)
    ? res.data
    : res.data?.data || res.data?.boards || [];

  console.log("✅ Processed boards:", boards);
  return boards;
};

export const getSingleBoardAPI = async (boardId) => {
  console.log("🔄 Fetching board:", boardId);
  const res = await API.get(ENDPOINTS.BOARD.GET_SINGLE(boardId));
  console.log("📦 Raw API response:", res);
  console.log("📦 API response data:", res.data);

  // Handle both direct object or wrapped response
  const board = res.data?.board || res.data?.data || res.data;

  console.log("✅ Processed board:", board);
  return board;
};

export const updateBoardAPI = async ({ boardId, data }) => {
  const res = await API.put(ENDPOINTS.BOARD.UPDATE(boardId), data);
  return res.data;
};

export const deleteBoardAPI = async (boardId) => {
  const res = await API.delete(ENDPOINTS.BOARD.DELETE(boardId));
  return res.data;
};

export const getTasksCountByBoardAPI = async (boardId) => {
  console.log("🔄 Fetching task count for board:", boardId);
  const res = await API.get(ENDPOINTS.TASK.GET_BY_BOARD(boardId));
  const tasks = Array.isArray(res.data)
    ? res.data
    : res.data?.data || res.data?.tasks || [];
  const count = tasks.length;
  console.log(`✅ Board ${boardId} has ${count} tasks`);
  return count;
};
