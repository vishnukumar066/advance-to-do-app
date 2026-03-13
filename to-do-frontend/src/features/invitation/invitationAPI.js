import { ENDPOINTS } from "../../api/endpoints";
import API from "../../api/axios";

export const inviteMemberAPI = async ({ workspaceId, data }) => {
  const res = await API.post(ENDPOINTS.INVITATION.INVITE(workspaceId), data);
  return res.data;
};

export const getMyInvitationsAPI = async () => {
  console.log("🔄 Fetching my invitations");
  const res = await API.get(ENDPOINTS.INVITATION.MY_INVITATIONS);
  console.log("📦 Raw API response:", res);
  console.log("📦 API response data:", res.data);

  // Handle both raw array and wrapped response
  const invitations = Array.isArray(res.data)
    ? res.data
    : res.data?.data || res.data?.invitations || [];

  console.log("✅ Processed invitations:", invitations);
  return invitations;
};

export const acceptInvitationAPI = async (invitationId) => {
  const res = await API.put(ENDPOINTS.INVITATION.ACCEPT(invitationId));
  return res.data;
};

export const rejectInvitationAPI = async ({ invitationId, data }) => {
  const res = await API.put(ENDPOINTS.INVITATION.REJECT(invitationId), data);
  return res.data;
};
