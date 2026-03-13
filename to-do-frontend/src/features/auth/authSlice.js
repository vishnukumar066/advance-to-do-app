import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  registerUserAPI,
  verifyOtpAPI,
  loginUserAPI,
  verifyLoginOtpAPI,
  resendOtpAPI,
  getMeAPI,
  forgotPasswordAPI,
  resetPasswordAPI,
  logoutAPI,
} from "./authAPI";

const initialState = {
  user: null,
  loading: false,
  error: null,
  otpSent: false,
  loginOtpSent: false,
  isAuthenticated: false,
};

// REGISTER
export const registerUser = createAsyncThunk("auth/register", registerUserAPI);

// VERIFY REGISTER OTP
export const verifyOtp = createAsyncThunk("auth/verifyOtp", verifyOtpAPI);

// LOGIN STEP 1
export const loginUser = createAsyncThunk("auth/login", loginUserAPI);

// LOGIN OTP
export const verifyLoginOtp = createAsyncThunk(
  "auth/verifyLoginOtp",
  verifyLoginOtpAPI,
);

// RESEND OTP
export const resendOtp = createAsyncThunk("auth/resendOtp", resendOtpAPI);

// SESSION RESTORE
export const getCurrentUser = createAsyncThunk("auth/getMe", getMeAPI);

// FORGOT PASSWORD
export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  forgotPasswordAPI,
);

// RESET PASSWORD
export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  ({ token, data }) => resetPasswordAPI(token, data),
);

// LOGOUT
export const logoutUser = createAsyncThunk("auth/logout", logoutAPI);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.fulfilled, (state) => {
        state.otpSent = true;
      })
      .addCase(loginUser.fulfilled, (state) => {
        state.loginOtpSent = true;
      })
      .addCase(verifyOtp.fulfilled, (state, action) => {
        // Handle both nested and direct user data
        const userData = action.payload.data?.user || action.payload.user;
        state.user = userData;
        // CRITICAL: Always set to true on successful OTP verification
        state.isAuthenticated = true;
        console.log("✅ verifyOtp.fulfilled - Setting isAuthenticated = true");
      })
      .addCase(verifyLoginOtp.fulfilled, (state, action) => {
        // Handle both nested and direct user data
        const userData = action.payload.data?.user || action.payload.user;
        state.user = userData;
        // CRITICAL: Always set to true on successful login OTP verification
        state.isAuthenticated = true;
        console.log(
          "✅ verifyLoginOtp.fulfilled - Setting isAuthenticated = true",
        );
      })
      .addCase(getCurrentUser.pending, (state) => {
        // Keep authenticated while fetching user details
        // Don't reset anything
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        // Handle both nested and direct user data
        const userData = action.payload.data?.user || action.payload.user;
        state.user = userData;
        // Keep authenticated on success
        state.isAuthenticated = true;
      })
      .addCase(getCurrentUser.rejected, (state) => {
        // CRITICAL: Do NOT reset isAuthenticated on failure
        // User is still authenticated if token exists
        // Just keep the current state set by verifyLoginOtp
        console.log(
          "⚠️ getCurrentUser failed, but keeping authenticated state",
        );
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      });
  },
});

export default authSlice.reducer;
