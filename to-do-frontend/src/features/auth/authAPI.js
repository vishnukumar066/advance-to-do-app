import { ENDPOINTS } from "../../api/endpoints";
import API from "../../api/axios";
import { removeAccessToken, setAccessToken } from "../../utils/storage";

export const registerUserAPI = async (data) => {
  const res = await API.post(ENDPOINTS.AUTH.REGISTER, data);
  return res.data;
};

export const verifyOtpAPI = async (data) => {
  const res = await API.post(ENDPOINTS.AUTH.OTP_VERIFY, data);
  // Save token (backend returns either 'accessToken' or 'token')
  const token = res.data?.accessToken || res.data?.token;
  if (token) {
    setAccessToken(token);
  }
  return res.data;
};

export const resendOtpAPI = async (data) => {
  const res = await API.post(ENDPOINTS.AUTH.RESEND_OTP, data);
  return res.data;
};

export const loginUserAPI = async (data) => {
  const res = await API.post(ENDPOINTS.AUTH.LOGIN, data);
  return res.data;
};

export const verifyLoginOtpAPI = async (data) => {
  const res = await API.post(ENDPOINTS.AUTH.LOGIN_OTP_VERIFY, data);
  // Save token (backend returns either 'accessToken' or 'token')
  const token = res.data?.accessToken || res.data?.token;
  if (token) {
    console.log("💾 Token saved to localStorage");
    setAccessToken(token);
  }
  return res.data;
};

export const getMeAPI = async () => {
  try {
    const res = await API.get(ENDPOINTS.AUTH.ME);
    return res.data;
  } catch (error) {
    console.error("Failed to fetch user details:", error);
    throw error;
  }
};

export const forgotPasswordAPI = async (data) => {
  const res = await API.get(ENDPOINTS.AUTH.FORGOT_PASSWORD, {
    params: data,
  });
  return res.data;
};

export const resetPasswordAPI = async (token, data) => {
  const res = await API.post(ENDPOINTS.AUTH.RESET_PASSWORD(token), data);
  return res.data;
};

export const logoutAPI = async () => {
  await API.post(ENDPOINTS.AUTH.LOGOUT);
  removeAccessToken();
};
