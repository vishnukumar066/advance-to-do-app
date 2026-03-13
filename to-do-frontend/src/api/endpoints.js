export const ENDPOINTS = {
  AUTH: {
    REGISTER: "/user/register",
    OTP_VERIFY: "/user/otp-verification",
    LOGIN: "/user/login",
    LOGIN_OTP_VERIFY: "/user/login-otp-verification",
    RESEND_OTP: "/user/resend-otp",
    ME: "/user/me",
    LOGOUT: "/user/logout",
    FORGOT_PASSWORD: "/user/password/forgot",
    RESET_PASSWORD: (token) => `/user/password/reset/${token}`,
  },

  WORKSPACE: {
    CREATE: "/workspace/create",
    GET_USER: "/workspace/get-user-workspace",
    GET_SINGLE: (id) => `/workspace/${id}`,
    UPDATE: (id) => `/workspace/${id}`,
    DELETE: (id) => `/workspace/${id}`,
    UPDATE_ROLE: (workspaceId, memberId) =>
      `/workspace/${workspaceId}/member/${memberId}/role`,
  },

  BOARD: {
    CREATE: (workspaceId) => `/board/workspace/${workspaceId}`,
    GET_BY_WORKSPACE: (workspaceId) => `/board/workspace/${workspaceId}`,
    GET_SINGLE: (boardId) => `/board/${boardId}`,
    UPDATE: (boardId) => `/board/${boardId}`,
    DELETE: (boardId) => `/board/${boardId}`,
  },

  TASK: {
    CREATE: (boardId) => `/task/board/${boardId}`,
    GET_BY_BOARD: (boardId) => `/task/board/${boardId}`,
    UPDATE: (taskId) => `/task/${taskId}`,
    MOVE: (taskId) => `/task/${taskId}/move`,
    DELETE: (taskId) => `/task/${taskId}`,
    ASSIGN: (taskId) => `/task/${taskId}/assign`,
    REMOVE_ASSIGNEE: (taskId, userId) => `/task/${taskId}/remove/${userId}`,
  },

  INVITATION: {
    INVITE: (workspaceId) => `/invitation/${workspaceId}/invite`,
    MY_INVITATIONS: "/invitation/my-invitations",
    ACCEPT: (id) => `/invitation/accept/${id}`,
    REJECT: (id) => `/invitation/reject/${id}`,
  },

  NOTIFICATION: {
    GET_ALL: "/notification",
    UNREAD_COUNT: "/notification/unread-count",
    MARK_ONE: (id) => `/notification/${id}/read`,
    MARK_ALL: "/notification/read-all",
    DELETE: (id) => `/notification/delete/${id}`,
  },

  ACTIVITY: {
    WORKSPACE: (workspaceId) => `/activity-log/workspace/${workspaceId}`,
    ENTITY: (type, id) => `/activity-log/entity/${type}/${id}`,
    MY_ACTIVITY: "/activity-log/me",
  },
};
