import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getWorkspaceActivityAPI,
  getEntityActivityAPI,
  getMyActivityAPI,
} from "./activityAPI";

const initialState = {
  logs: [],
  loading: false,
  error: null,
};

export const getWorkspaceActivity = createAsyncThunk(
  "activity/getWorkspaceActivity",
  getWorkspaceActivityAPI,
);

export const getEntityActivity = createAsyncThunk(
  "activity/getEntityActivity",
  getEntityActivityAPI,
);

export const getMyActivity = createAsyncThunk(
  "activity/getMyActivity",
  getMyActivityAPI,
);

const activitySlice = createSlice({
  name: "activity",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getWorkspaceActivity.pending, (state) => {
        state.loading = true;
      })
      .addCase(getWorkspaceActivity.fulfilled, (state, action) => {
        state.loading = false;
        state.logs = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(getWorkspaceActivity.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(getEntityActivity.pending, (state) => {
        state.loading = true;
      })
      .addCase(getEntityActivity.fulfilled, (state, action) => {
        state.loading = false;
        state.logs = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(getEntityActivity.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(getMyActivity.pending, (state) => {
        state.loading = true;
      })
      .addCase(getMyActivity.fulfilled, (state, action) => {
        state.loading = false;
        state.logs = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(getMyActivity.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export default activitySlice.reducer;
