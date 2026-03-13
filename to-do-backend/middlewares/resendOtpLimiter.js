import { User } from "../models/userModel.js";
import { catchAsyncError } from "../utils/catchAsyncError.js";
import ErrorHandler from "./error.js";


export const resendOtpLimiter = catchAsyncError( async (req, res, next) => {
  const { email } = req.body;

  if (!email) {
    return next(new ErrorHandler("Email is required", 400));
  }

  const user = await User.findOne({ email });

  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }

  const now = Date.now();

  // If first OTP never sent
  if (!user.OTPFirstSentAt) {
    user.OTPFirstSentAt = now;
    user.OTPCount = 0;
    await user.save({ validateModifiedOnly: true });
    req.user = user;
    return next();
  }

  // 1 hour window reset logic
  const oneHour = 60 * 60 * 1000;
  if (now - user.OTPFirstSentAt > oneHour) {
    user.OTPFirstSentAt = now;
    user.OTPCount = 0;
  }

  // Max 3 OTP per hour check
  if (user.OTPCount >= 10) {
    return next(
      new ErrorHandler(
        "Maximum OTP limit reached. Try again after 1 hour.",
        429,
      ),
    );
  }

  // 60 second cooldown check
  const oneMinute = 60 * 1000;
  if (user.OTPLastSentAt && now - user.OTPLastSentAt < oneMinute) {
    const secondsLeft = Math.ceil(
      (oneMinute - (now - user.OTPLastSentAt)) / 1000,
    );
    return next(
      new ErrorHandler(
        `Please wait ${secondsLeft} seconds before requesting OTP again`,
        429,
      ),
    );
  }

  req.user = user;
  next();
});
