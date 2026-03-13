import crypto from "crypto";

import { User } from "../models/userModel.js";
import { sendOTP } from "../utils/sendOTP.js";
import { sendToken } from "../utils/sendToken.js";
import { generateOTP } from "../utils/generateOTP.js";
import { catchAsyncError } from "../utils/catchAsyncError.js";
import { sendEmail } from "../utils/sendEmail.js";
import ErrorHandler from "../middlewares/error.js";
import { createActivityLog } from "../services/activityLogService.js";

export const register = catchAsyncError(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !phone || !password) {
    return res.status(400).json({ message: "Please fill all the fields" });
  }

  function validatePhoneNumber(phone) {
    const phoneRegex = /^\+91\d{10}$/;
    return phoneRegex.test(phone);
  }

  if (!validatePhoneNumber(phone)) {
    return res.status(400).json({ message: "Please enter valid phone number" });
  }

  const exitingUser = await User.findOne({
    $or: [
      {
        email: email,
        accountVerified: true,
      },
      {
        phone: phone,
        accountVerified: true,
      },
    ],
  });

  if (exitingUser) {
    return res.status(400).json({ message: "User already exists" });
  }

  const registrationAttemptsByUser = await User.find({
    $or: [
      {
        email: email,
        accountVerified: false,
      },
      {
        phone: phone,
        accountVerified: false,
      },
    ],
  });

  if (registrationAttemptsByUser.length >= 5) {
    return res
      .status(400)
      .json({ message: "You exceed maximum (5) number of attempts" });
  }

  const otp = generateOTP();

  const user = await User.create({
    name,
    email,
    password,
    phone,
    OTP: otp,
    OTPExpire: Date.now() + 10 * 60 * 1000,
  });

  await user.save();

  // 🔥 ACTIVITY LOG (ACCOUNT REGISTERED)
  await createActivityLog({
    user: user._id,
    action: "USER_REGISTERED",
    entityType: "User",
    entityId: user._id,
    metadata: {
      email: user.email,
      phone: user.phone,
      method: "email_registration",
    },
    ipAddress: req.ip,
  });

  await sendOTP(email, otp);

  res.status(201).json({
    message: "OTP is sent, Please verify OTP.",
  });
});

// validate otp
export const otpVerification = catchAsyncError(async (req, res) => {
  try {
    const { email, OTP } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Please provide email." });
    }

    try {
      const userAllEntries = await User.find({
        $or: [
          {
            email: email,
            isVerified: false,
          },
        ],
      }).sort({ createdAt: -1 });

      if (!userAllEntries || userAllEntries.length === 0) {
        console.log("user not found:", userAllEntries);

        return res.status(404).json({
          success: false,
          message: "User NOT found",
        });
      }

      // for latest entries of user i.e all enteries will delete before this new registation
      let user;

      if (userAllEntries.length > 1) {
        user = userAllEntries[0];
        await User.deleteMany({
          _id: { $ne: user._id },
          $or: [{ email: email, isVerified: false }],
        });
      } else {
        user = userAllEntries[0];
      }

      console.log("OTP checking: ", user.OTP, Number(OTP));

      if (Number(user.OTP) !== Number(OTP)) {
        console.log("Invalid OTP entered: ", OTP);
        return res.status(400).json({
          success: false,
          message: "Invalid OTP. Please try again.",
        });
      }

      if (Date.now() > user.OTPExpire.getTime()) {
        console.log(user.OTPExpire);

        return res.status(400).json({
          success: false,
          message: "OTP has expired. Please register again.",
        });
      }

      //finally verified the user
      user.isVerified = true;
      user.OTP = null;
      user.OTPExpire = null;
      await user.save({ validateModifiedOnly: true });

      // 🔥 ACTIVITY LOG (ACCOUNT VERIFIED)
      await createActivityLog({
        user: user._id,
        action: "ACCOUNT_VERIFIED",
        entityType: "User",
        entityId: user._id,
        metadata: {
          email: user.email,
        },
        ipAddress: req.ip,
      });

      sendToken(user, 200, "Account verified successfully", res);
    } catch (error) {
      console.log("Error while verifying otp: ", error);

      return res.status(500).json({
        success: false,
        message: "Error verifying OTP. Please try again later.",
      });
    }
  } catch (error) {
    console.log("Error while validating otp: ", error);
  }
});

//Login Functionality
export const login = catchAsyncError(async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new ErrorHandler("Please fill all the fields", 400));
    }

    const user = await User.findOne({
      email: email,
      isVerified: true,
    }).select("+password");

    if (!user) {
      return next(new ErrorHandler("User not found", 404));
    }

    const isPasswordMatched = await user.comparePassword(password);
    if (!isPasswordMatched) {
      return next(new ErrorHandler("Invalid password", 401));
    }

    //otp sending
    const otp = generateOTP();
    user.OTP = otp;
    ((user.OTPExpire = Date.now() + 10 * 60 * 1000),
      await user.save({ validateModifiedOnly: true }));

    // 🔥 ACTIVITY LOG (LOGIN OTP SENT)
    await createActivityLog({
      user: user._id,
      action: "LOGIN_OTP_SENT",
      entityType: "User",
      entityId: user._id,
      metadata: {
        email: user.email,
      },
      ipAddress: req.ip,
    });

    await sendOTP(email, otp);

    res.status(201).json({
      message: "Login OTP is sent, Please verify OTP.",
    });

    // sendToken(user, 200, "Login successful", res);
  } catch (error) {
    console.log("Error while logging in: ", error);
    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again later.",
    });
  }
});

// validate login otp
export const validateLoginOTP = catchAsyncError(async (req, res, next) => {
  try {
    const { email, OTP } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Please provide email." });
    }

    try {
      const user = await User.findOne({ email });

      if (!user || !user.OTP) {
        return res.status(400).json({
          success: false,
          message: "User NOT found / Invalid login request",
        });
      }

      if (Number(user.OTP) !== Number(OTP)) {
        console.log("Invalid OTP entered: ", OTP);
        return res.status(400).json({
          success: false,
          message: "Invalid OTP. Please try again.",
        });
      }

      if (Date.now() > user.OTPExpire.getTime()) {
        console.log(user.OTPExpire);

        return res.status(400).json({
          success: false,
          message: "OTP expired. Please try again.",
        });
      }

      //finally login the user
      user.OTP = null;
      user.OTPExpire = null;
      await user.save({ validateModifiedOnly: true });

      // 🔥 ACTIVITY LOG (USER LOGIN SUCCESS)
      await createActivityLog({
        user: user._id,
        action: "USER_LOGIN",
        entityType: "User",
        entityId: user._id,
        metadata: {
          loginMethod: "email_otp",
        },
        ipAddress: req.ip,
      });

      sendToken(user, 200, "Login successfully", res);
    } catch (error) {
      console.log("Error while verifying login otp: ", error);
      return res.status(500).json({
        success: false,
        message: "Error verifying login OTP. Please try again later.",
      });
    }
  } catch (error) {
    console.log("Error While Validating login otp:", error);
    return res.status(500).json({
      success: false,
      message: "Error to get email for Verifying OTP. Please try again later.",
    });
  }
});

// Logout functionality
export const logout = catchAsyncError(async (req, res, next) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    user.tokenVersion += 1;
    await user.save({ validateModifiedOnly: true });

    // 🔥 ACTIVITY LOG (USER LOGOUT)
    await createActivityLog({
      user: user._id,
      action: "USER_LOGOUT",
      entityType: "User",
      entityId: user._id,
      ipAddress: req.ip,
    });

    res
      .status(200)
      .cookie("token", null, {
        expires: new Date(Date.now()),
        httpOnly: true,
        secure: true,
        sameSite: "none",
      })
      .json({
        success: true,
        message: "Logged out successfully",
      });
  } catch (error) {
    console.log("Error While logout", error);
    return res.status(500).json({
      success: false,
      message: "Error while logout. Please try again later.",
    });
  }
});

//getuser functionaity
export const getUser = catchAsyncError(async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) {
      return next(new ErrorHandler("User not found", 404));
    }
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.log("Error While getting the user", error);
    return res.status(500).json({
      success: false,
      message: "Error while getting the user. Please try again later.",
    });
  }
});

// forgot password
export const forgotPassword = catchAsyncError(async (req, res, next) => {
  try {
    const email = req.body.email;
    if (!email) {
      return next(new ErrorHandler("Please provide your email", 400));
    }
    const user = await User.findOne({ email: email, isVerified: true });
    if (!user) {
      return next(new ErrorHandler("User not found", 404));
    }

    const resetToken = user.createPasswordResetToken();
    await user.save({ validateModifiedOnly: true });

    // 🔥 ACTIVITY LOG (PASSWORD RESET REQUESTED)
    await createActivityLog({
      user: user._id,
      action: "PASSWORD_RESET_REQUESTED",
      entityType: "User",
      entityId: user._id,
      metadata: {
        email: user.email,
      },
      ipAddress: req.ip,
    });

    const resetUrl = `${process.env.FRONTEND_URL}/password/reset/${resetToken}`;
    const message = `You requested a password reset. Please click on the link below to reset your password:\n\n${resetUrl}\n\nIf you did not request this, please ignore this email.`;

    //sending email for forgot password link
    try {
      await sendEmail(user.email, "Password Reset", message);
      res.status(200).json({
        success: true,
        message: "Password reset email sent successfully",
      });
    } catch (error) {
      user.passwordResetToken = undefined;
      user.passwordResetExpire = undefined;
      await user.save({ validateModifiedOnly: true });
      console.log("Error while sending password reset email: ", error);
      return res.status(500).json({
        success: false,
        message: "Error sending password reset email. Please try again later.",
      });
    }
  } catch (error) {
    console.log("Error in forgot password: ", error);
    return res.status(500).json({
      success: false,
      message:
        "Error processing forgot password request. Please try again later.",
    });
  }
});

//reset password functionality
export const resetPassword = catchAsyncError(async (req, res, next) => {
  try {
    const resetToken = req.params.token;
    const { password } = req.body;
    if (!password) {
      return next(new ErrorHandler("Please provide a new password", 400));
    }

    const passwordResetToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    const user = await User.findOne({
      passwordResetToken,
      passwordResetExpire: { $gt: Date.now() },
    });

    if (!user) {
      return next(
        new ErrorHandler("Invalid or expired password reset token", 400),
      );
    }

    if (req.body.password !== req.body.confirmPassword) {
      return next(
        new ErrorHandler("Password and confirm password do not match", 400),
      );
    }

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpire = undefined;
    user.tokenVersion += 1;
    await user.save();

    // ACTIVITY LOG (PASSWORD RESET SUCCESS)
    await createActivityLog({
      user: user._id,
      action: "PASSWORD_RESET_SUCCESS",
      entityType: "User",
      entityId: user._id,
      ipAddress: req.ip,
    });

    sendToken(user, 200, "Password reset successful", res);
  } catch (error) {
    console.log("Error in reset password: ", error);
    return res.status(500).json({
      success: false,
      message:
        "Error processing password reset request. Please try again later.",
    });
  }
});

// resend otp controller
export const resendOtp = catchAsyncError(async (req, res, next) => {
  try {
    const user = req.user;

    console.log("Checking reset otp mail:", user.email);

    if (!user || !user.email) {
      return next(new ErrorHandler("User email not found", 400));
    }

    if (user.isVerified) {
      return next(new ErrorHandler("User already verified", 400));
    }

    // Generate 6 digit OTP
    const otp = generateOTP();

    user.OTP = otp;
    user.OTPExpire = Date.now() + 10 * 60 * 1000; // 5 minutes
    user.OTPCount += 1;
    user.OTPLastSentAt = Date.now();

    await user.save({ validateModifiedOnly: true });

    // ACTIVITY LOG (OTP RESENT)
    await createActivityLog({
      user: user._id,
      action: "OTP_RESENT",
      entityType: "User",
      entityId: user._id,
      metadata: {
        email: user.email,
      },
      ipAddress: req.ip,
    });

    await sendOTP(user.email, otp);

    res.status(200).json({
      success: true,
      message: "OTP resent successfully",
    });
  } catch (error) {
    console.log("Error while resending OTP: ", error);
  }
});

//Google Login
export const googleCallback = async (req, res, next) => {
  try {
    const user = req.user;
    const token = user.generateToken();

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // ACTIVITY LOG (GOOGLE LOGIN)
await createActivityLog({
  user: user._id,
  action: "USER_LOGIN_GOOGLE",
  entityType: "User",
  entityId: user._id,
  metadata: {
    loginMethod: "google_oauth",
  },
  ipAddress: req.ip,
});

    return res.redirect(process.env.FRONTEND_URL);
  } catch (error) {
    console.error("Error While signin with google", error);
    return res.redirect(`${process.env.FRONTEND_URL}/login?error=oauth_failed`);
  }
};