import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  createBoardAPI,
  getBoardsByWorkspaceAPI,
  getSingleBoardAPI,
  updateBoardAPI,
  deleteBoardAPI,
  getTasksCountByBoardAPI,
} from "./boardAPI";

const initialState = {
  boards: [],
  currentBoard: null,
  boardTaskCounts: {}, // { boardId: taskCount }
  loading: false,
  error: null,
};

export const createBoard = createAsyncThunk("board/create", createBoardAPI);

export const getBoardsByWorkspace = createAsyncThunk(
  "board/getByWorkspace",
  getBoardsByWorkspaceAPI,
);

export const getSingleBoard = createAsyncThunk(
  "board/getSingle",
  getSingleBoardAPI,
);

export const updateBoard = createAsyncThunk("board/update", updateBoardAPI);

export const deleteBoard = createAsyncThunk("board/delete", deleteBoardAPI);

// Fetch task counts for all boards in a workspace
export const getTasksCountByBoard = createAsyncThunk(
  "board/getTasksCount",
  async (boardIds) => {
    // boardIds is an array of board IDs
    const counts = {};
    for (const boardId of boardIds) {
      try {
        const count = await getTasksCountByBoardAPI(boardId);
        counts[boardId] = count;
      } catch (error) {
        counts[boardId] = 0;
      }
    }
    return counts;
  },
);

const boardSlice = createSlice({
  name: "board",
  initialState,
  reducers: {
    setCurrentBoard: (state, action) => {
      state.currentBoard = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createBoard.pending, (state) => {
        state.loading = true;
      })
      .addCase(createBoard.fulfilled, (state, action) => {
        state.loading = false;
        state.boards.push(action.payload);
      })
      .addCase(createBoard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(getBoardsByWorkspace.pending, (state) => {
        state.loading = true;
      })
      .addCase(getBoardsByWorkspace.fulfilled, (state, action) => {
        state.loading = false;
        state.boards = Array.isArray(action.payload) ? action.payload : [];
        console.log("✅ Boards loaded:", state.boards);
      })
      .addCase(getBoardsByWorkspace.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
        state.boards = [];
        console.error("❌ Failed to load boards:", action.error);
      })
      .addCase(getSingleBoard.pending, (state) => {
        state.loading = true;
      })
      .addCase(getSingleBoard.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBoard = action.payload;
      })
      .addCase(getSingleBoard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(updateBoard.fulfilled, (state, action) => {
        const index = state.boards.findIndex(
          (b) => b._id === action.payload._id,
        );
        if (index > -1) {
          state.boards[index] = action.payload;
        }
        if (state.currentBoard?._id === action.payload._id) {
          state.currentBoard = action.payload;
        }
      })
      .addCase(deleteBoard.fulfilled, (state, action) => {
        state.boards = state.boards.filter((b) => b._id !== action.payload._id);
        if (state.currentBoard?._id === action.payload._id) {
          state.currentBoard = null;
        }
      })
      .addCase(getTasksCountByBoard.fulfilled, (state, action) => {
        state.boardTaskCounts = { ...state.boardTaskCounts, ...action.payload };
        console.log("✅ Task counts loaded:", state.boardTaskCounts);
      })
      .addCase(getTasksCountByBoard.rejected, (state, action) => {
        console.error("❌ Failed to load task counts:", action.error);
      });
  },
});

export const { setCurrentBoard } = boardSlice.actions;
export default boardSlice.reducer;
