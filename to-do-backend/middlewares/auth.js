import { User } from "../models/userModel.js";
import { catchAsyncError } from "../utils/catchAsyncError.js";
import ErrorHandler from "./error.js";
import jwt from "jsonwebtoken";

export const isAuthenticated = catchAsyncError(async (req, res, next) => {
  const { token } = req.cookies;
  if (!token) {
    return next(new ErrorHandler("Please login to access this resource", 401));
  }
  try {
    const decodedData = jwt.verify(token, process.env.JWT_SECRET_KEY);
      const user = await User.findById(decodedData.id);
      
    if (!user || user.tokenVersion !== decodedData.tokenVersion) {
        return next(
          new ErrorHandler("Session expired. Please login again.", 401),
        );
      }
      
      req.user = user;
      next();
  } catch (error) {
    return next(new ErrorHandler("Invalid token, please login again", 401));
  }
});
