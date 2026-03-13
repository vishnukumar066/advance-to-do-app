import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  createTaskAPI,
  getTasksByBoardAPI,
  updateTaskAPI,
  moveTaskAPI,
  deleteTaskAPI,
  assignTaskAPI,
  removeAssigneeAPI,
} from "./taskAPI";

const initialState = {
  tasks: [],
  loading: false,
  error: null,
};

export const createTask = createAsyncThunk("task/create", createTaskAPI);

export const getTasksByBoard = createAsyncThunk(
  "task/getByBoard",
  getTasksByBoardAPI,
);

export const updateTask = createAsyncThunk("task/update", updateTaskAPI);

export const moveTask = createAsyncThunk("task/move", moveTaskAPI);

export const deleteTask = createAsyncThunk("task/delete", deleteTaskAPI);

export const assignTask = createAsyncThunk("task/assign", assignTaskAPI);

export const removeAssignee = createAsyncThunk(
  "task/removeAssignee",
  removeAssigneeAPI,
);

const taskSlice = createSlice({
  name: "task",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createTask.pending, (state) => {
        state.loading = true;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks.push(action.payload);
      })
      .addCase(createTask.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(getTasksByBoard.pending, (state) => {
        state.loading = true;
      })
      .addCase(getTasksByBoard.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = Array.isArray(action.payload)
          ? action.payload
          : action.payload.tasks || [];
        console.log("✅ Tasks loaded:", state.tasks);
      })
      .addCase(getTasksByBoard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
        state.tasks = [];
        console.error("❌ Failed to load tasks:", action.error);
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const index = state.tasks.findIndex(
          (t) => t._id === action.payload._id,
        );
        if (index > -1) {
          state.tasks[index] = action.payload;
        }
      })
      .addCase(moveTask.fulfilled, (state, action) => {
        const index = state.tasks.findIndex(
          (t) => t._id === action.payload._id,
        );
        if (index > -1) {
          state.tasks[index] = action.payload;
        }
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter((t) => t._id !== action.payload._id);
      })
      .addCase(assignTask.fulfilled, (state, action) => {
        const index = state.tasks.findIndex(
          (t) => t._id === action.payload._id,
        );
        if (index > -1) {
          state.tasks[index] = action.payload;
        }
      })
      .addCase(removeAssignee.fulfilled, (state, action) => {
        const index = state.tasks.findIndex(
          (t) => t._id === action.payload._id,
        );
        if (index > -1) {
          state.tasks[index] = action.payload;
        }
      });
  },
});

export default taskSlice.reducer;
