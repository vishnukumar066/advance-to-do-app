import express from "express";
import { isAuthenticated } from "../middlewares/auth.js";
import { archiveTask, assignTask, createTask, getBoardTasks, moveTask, removeAssignee, updateTask } from "../controllers/taskController.js";

const taskRouter = express.Router();

taskRouter.use(isAuthenticated);

taskRouter.post("/board/:boardId", createTask);
taskRouter.get("/board/:boardId", getBoardTasks);
taskRouter.put("/:taskId", updateTask);
taskRouter.patch("/:taskId/move", moveTask);
taskRouter.delete("/:taskId", archiveTask);

taskRouter.patch("/:taskId/assign", assignTask);
taskRouter.patch("/:taskId/remove/:userId", removeAssignee);

export default taskRouter;
