import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import themeReducer from "../theme/themeSlice";
import workspaceReducer from "../features/workspace/workspaceSlice";
import boardReducer from "../features/board/boardSlice";
import taskReducer from "../features/task/taskSlice";
import invitationReducer from "../features/invitation/invitationSlice";
import notificationReducer from "../features/notification/notificationSlice";
import activityReducer from "../features/activity/activitySlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    theme: themeReducer,
    workspace: workspaceReducer,
    board: boardReducer,
    task: taskReducer,
    invitation: invitationReducer,
    notification: notificationReducer,
    activity: activityReducer,
  },
});
