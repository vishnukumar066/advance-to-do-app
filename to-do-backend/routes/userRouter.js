import express from "express";
import { forgotPassword, getUser, googleCallback, login, logout, otpVerification, register, resendOtp, resetPassword, validateLoginOTP } from "../controllers/userController.js";
import { isAuthenticated } from "../middlewares/auth.js";
import { resendOtpLimiter } from "../middlewares/resendOtpLimiter.js";
import passport from "passport";

const userRouter = express.Router();

//Google
userRouter.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));
userRouter.get(
  "/google/callback",
  passport.authenticate("google", { session: false }), googleCallback
);

userRouter.post("/register", register);
userRouter.post("/otp-verification", otpVerification);
userRouter.post("/login", login);
userRouter.post("/login-otp-verification", validateLoginOTP);

userRouter.post("/resend-otp", resendOtpLimiter, resendOtp);

userRouter.get("/me", isAuthenticated, getUser);
userRouter.get("/logout", isAuthenticated, logout);
userRouter.post("/password/forgot", forgotPassword);
userRouter.put("/password/reset/:token", resetPassword);


export default userRouter;