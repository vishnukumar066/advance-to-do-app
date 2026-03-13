import express from "express";
import { isAuthenticated } from "../middlewares/auth.js";
import { archiveBoard, createBoard, getSingleBoard, getWorkspaceBoards, updateBoard } from "../controllers/boardController.js";

const boardRouter = express.Router();


boardRouter.post("/workspace/:workspaceId", isAuthenticated, createBoard);
boardRouter.get("/workspace/:workspaceId", isAuthenticated, getWorkspaceBoards);
boardRouter.get("/:boardId", isAuthenticated, getSingleBoard);
boardRouter.put("/:boardId", isAuthenticated, updateBoard);
boardRouter.delete("/:boardId", isAuthenticated, archiveBoard);


export default boardRouter;
