import passport from "passport";
import "./config/passport/google.js";

import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import morgan from "morgan";
import userRouter from "./routes/userRouter.js";
import { errorMiddleware } from "./middlewares/error.js";
import workspaceRouter from "./routes/workspaceRouter.js";
import workspaceInvitationRouter from "./routes/workspaceInvitationRouter.js";
import boardRouter from "./routes/boardRouter.js";
import taskRouter from "./routes/taskRouter.js";
import notificationRouter from "./routes/notificationRouter.js";
import activityLogRouter from "./routes/activityLogRouter.js";

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.use(passport.initialize());
app.use("/api/v1/user", userRouter);
app.use("/api/v1/workspace", workspaceRouter);
app.use("/api/v1/invitation", workspaceInvitationRouter);
app.use("/api/v1/board", boardRouter);
app.use("/api/v1/task", taskRouter);
app.use("/api/v1/notification", notificationRouter);
app.use("/api/v1/activity-log", activityLogRouter);

app.use(errorMiddleware);

export default app;
