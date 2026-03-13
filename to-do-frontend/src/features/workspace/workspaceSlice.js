import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  createWorkspaceAPI,
  getUserWorkspacesAPI,
  getSingleWorkspaceAPI,
  updateWorkspaceAPI,
  deleteWorkspaceAPI,
  updateMemberRoleAPI,
  getBoardCountByWorkspaceAPI,
} from "./workspaceAPI";

const initialState = {
  workspaces: [],
  currentWorkspace: null,
  workspaceBoardCounts: {}, // { workspaceId: boardCount }
  loading: false,
  error: null,
};

export const createWorkspace = createAsyncThunk(
  "workspace/create",
  createWorkspaceAPI,
);

export const getUserWorkspaces = createAsyncThunk(
  "workspace/getUserWorkspaces",
  getUserWorkspacesAPI,
);

export const getSingleWorkspace = createAsyncThunk(
  "workspace/getSingle",
  getSingleWorkspaceAPI,
);

export const updateWorkspace = createAsyncThunk(
  "workspace/update",
  updateWorkspaceAPI,
);

export const deleteWorkspace = createAsyncThunk(
  "workspace/delete",
  deleteWorkspaceAPI,
);

export const updateMemberRole = createAsyncThunk(
  "workspace/updateMemberRole",
  updateMemberRoleAPI,
);

export const getBoardCountByWorkspace = createAsyncThunk(
  "workspace/getBoardCount",
  async (workspaceIds) => {
    // workspaceIds is an array of workspace IDs
    const counts = {};
    for (const workspaceId of workspaceIds) {
      try {
        const result = await getBoardCountByWorkspaceAPI(workspaceId);
        const id = String(result.id || workspaceId);
        const count = result.count !== undefined ? result.count : result;
        counts[id] = count;
      } catch (error) {
        console.error(
          `❌ Failed to fetch board count for ${workspaceId}:`,
          error,
        );
        counts[String(workspaceId)] = 0;
      }
    }
    console.log("📊 Board counts result:", counts);
    return counts;
  },
);

const workspaceSlice = createSlice({
  name: "workspace",
  initialState,
  reducers: {
    setCurrentWorkspace: (state, action) => {
      state.currentWorkspace = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createWorkspace.pending, (state) => {
        state.loading = true;
      })
      .addCase(createWorkspace.fulfilled, (state, action) => {
        state.loading = false;
        state.workspaces.push(action.payload);
      })
      .addCase(getUserWorkspaces.pending, (state) => {
        state.loading = true;
      })
      .addCase(getUserWorkspaces.fulfilled, (state, action) => {
        state.loading = false;
        // Handle both direct array and nested structure
        const data = action.payload;
        state.workspaces = Array.isArray(data)
          ? data
          : data.data || data.workspaces || [];
      })
      .addCase(getUserWorkspaces.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
        state.workspaces = [];
        console.error("❌ Failed to load workspaces:", action.error);
      })
      .addCase(getSingleWorkspace.pending, (state) => {
        state.loading = true;
      })
      .addCase(getSingleWorkspace.fulfilled, (state, action) => {
        state.loading = false;
        state.currentWorkspace = action.payload;
        console.log("✅ Workspace loaded:", state.currentWorkspace);
      })
      .addCase(getSingleWorkspace.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
        console.error("❌ Failed to load workspace:", action.error);
      })
      .addCase(updateWorkspace.fulfilled, (state, action) => {
        const index = state.workspaces.findIndex(
          (w) => w._id === action.payload._id,
        );
        if (index > -1) {
          state.workspaces[index] = action.payload;
        }
        if (state.currentWorkspace?._id === action.payload._id) {
          state.currentWorkspace = action.payload;
        }
      })
      .addCase(deleteWorkspace.fulfilled, (state, action) => {
        state.workspaces = state.workspaces.filter(
          (w) => w._id !== action.payload._id,
        );
        if (state.currentWorkspace?._id === action.payload._id) {
          state.currentWorkspace = null;
        }
      })
      .addCase(getBoardCountByWorkspace.fulfilled, (state, action) => {
        state.workspaceBoardCounts = {
          ...state.workspaceBoardCounts,
          ...action.payload,
        };
        console.log("✅ Board counts loaded:", state.workspaceBoardCounts);
      })
      .addCase(getBoardCountByWorkspace.rejected, (state, action) => {
        console.error("❌ Failed to load board counts:", action.error);
      });
  },
});

export const { setCurrentWorkspace } = workspaceSlice.actions;
export default workspaceSlice.reducer;
