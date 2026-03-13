import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  inviteMemberAPI,
  getMyInvitationsAPI,
  acceptInvitationAPI,
  rejectInvitationAPI,
} from "./invitationAPI";

const initialState = {
  invitations: [],
  loading: false,
  error: null,
};

export const inviteMember = createAsyncThunk(
  "invitation/invite",
  inviteMemberAPI,
);

export const getMyInvitations = createAsyncThunk(
  "invitation/getMyInvitations",
  getMyInvitationsAPI,
);

export const acceptInvitation = createAsyncThunk(
  "invitation/accept",
  acceptInvitationAPI,
);

export const rejectInvitation = createAsyncThunk(
  "invitation/reject",
  rejectInvitationAPI,
);

const invitationSlice = createSlice({
  name: "invitation",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getMyInvitations.pending, (state) => {
        state.loading = true;
      })
      .addCase(getMyInvitations.fulfilled, (state, action) => {
        state.loading = false;
        state.invitations = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(getMyInvitations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(acceptInvitation.fulfilled, (state, action) => {
        state.invitations = state.invitations.filter(
          (i) => i._id !== action.payload._id,
        );
      })
      .addCase(rejectInvitation.fulfilled, (state, action) => {
        state.invitations = state.invitations.filter(
          (i) => i._id !== action.payload._id,
        );
      });
  },
});

export default invitationSlice.reducer;
