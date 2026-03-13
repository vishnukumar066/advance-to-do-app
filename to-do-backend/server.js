import "./config/env.js";

import app from "./app.js";
import http from "http";
import { Server } from "socket.io";
import dbConnection from "./config/db.js";



dbConnection();
const server = http.createServer(app);

//socket.io
export const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

io.on("connection", (socket) => {
  console.log("User connected to socket: ", socket.id);

  socket.on("disconnect", () => {
    console.log("User disconnected to socket: ", socket.id);
  });
});

const PORT = process.env.PORT;

server.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});
