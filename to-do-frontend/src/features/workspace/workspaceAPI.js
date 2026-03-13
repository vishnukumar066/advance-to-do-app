import { ENDPOINTS } from "../../api/endpoints";
import API from "../../api/axios";

export const createWorkspaceAPI = async (data) => {
  const res = await API.post(ENDPOINTS.WORKSPACE.CREATE, data);
  return res.data;
};

export const getUserWorkspacesAPI = async () => {
  const res = await API.get(ENDPOINTS.WORKSPACE.GET_USER);
  return res.data;
};

export const getBoardCountByWorkspaceAPI = async (workspaceId) => {
  const id = String(workspaceId); // Ensure it's a string
  console.log("🔄 Fetching board count for workspace:", id);
  const res = await API.get(ENDPOINTS.BOARD.GET_BY_WORKSPACE(id));
  const boards = Array.isArray(res.data)
    ? res.data
    : res.data?.data || res.data?.boards || [];
  const count = boards.length;
  console.log(`✅ Workspace ${id} has ${count} boards`);
  return { id, count };
};

export const getSingleWorkspaceAPI = async (id) => {
  console.log("🔄 Fetching workspace:", id);
  const res = await API.get(ENDPOINTS.WORKSPACE.GET_SINGLE(id));
  console.log("📦 Raw API response:", res);
  console.log("📦 API response data:", res.data);

  // Handle both direct object or wrapped response
  const workspace = res.data?.workspace || res.data?.data || res.data;

  console.log("✅ Processed workspace:", workspace);
  return workspace;
};

export const updateWorkspaceAPI = async ({ id, data }) => {
  const res = await API.put(ENDPOINTS.WORKSPACE.UPDATE(id), data);
  return res.data;
};

export const deleteWorkspaceAPI = async (id) => {
  const res = await API.delete(ENDPOINTS.WORKSPACE.DELETE(id));
  return res.data;
};

export const updateMemberRoleAPI = async ({ workspaceId, memberId, data }) => {
  const res = await API.patch(
    ENDPOINTS.WORKSPACE.UPDATE_ROLE(workspaceId, memberId),
    data,
  );
  return res.data;
};
