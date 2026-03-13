import { ENDPOINTS } from "../../api/endpoints";
import API from "../../api/axios";

export const getWorkspaceActivityAPI = async (workspaceId) => {
  const res = await API.get(ENDPOINTS.ACTIVITY.WORKSPACE(workspaceId));
  return res.data;
};

export const getEntityActivityAPI = async ({ entityType, entityId }) => {
  const res = await API.get(ENDPOINTS.ACTIVITY.ENTITY(entityType, entityId));
  return res.data;
};

export const getMyActivityAPI = async () => {
  console.log("🔄 Fetching my activity");
  const res = await API.get(ENDPOINTS.ACTIVITY.MY_ACTIVITY);
  console.log("📦 Raw API response:", res);
  console.log("📦 API response data:", res.data);

  // Handle both raw array and wrapped response
  const logs = Array.isArray(res.data)
    ? res.data
    : res.data?.data || res.data?.logs || res.data?.activities || [];

  console.log("✅ Processed activity logs:", logs);
  return logs;
};
