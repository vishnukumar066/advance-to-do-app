import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { createTaskAPI, deleteTaskAPI, fetchTasksAPI, updateTaskAPI } from "../../services/taskApi";

export const fetchTasks = createAsyncThunk(
  "tasks/fetch",
  async (params, { rejectWithValue }) => {
    try {
      const { data } = await fetchTasksAPI(params);
      return data;
    } catch (err) {
      return rejectWithValue(err.response.data.message);
    }
  },
);

export const createTask = createAsyncThunk(
  "tasks/create",
  async (task, { rejectWithValue }) => {
    try {
      const { data } = await createTaskAPI(task);
      return data;
    } catch (err) {
      return rejectWithValue(err.response.data.message);
    }
  },
);

export const updateTask = createAsyncThunk(
  "tasks/update",
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const { data } = await updateTaskAPI(id, updates);
      return data;
    } catch (err) {
      return rejectWithValue(err.response.data.message);
    }
  },
);

export const deleteTask = createAsyncThunk(
  "tasks/delete",
  async (id, { rejectWithValue }) => {
    try {
      await deleteTaskAPI(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response.data.message);
    }
  },
);

const taskSlice = createSlice({
  name: "tasks",
  initialState: {
    tasks: [],
    pagination: {},
    loading: false,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = action.payload.tasks;
        state.pagination = action.payload.pagination;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.tasks.unshift(action.payload);
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const index = state.tasks.findIndex(
          (t) => t._id === action.payload._id,
        );
        if (index !== -1) state.tasks[index] = action.payload;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter((t) => t._id !== action.payload);
      });
  },
});

export default taskSlice.reducer;
