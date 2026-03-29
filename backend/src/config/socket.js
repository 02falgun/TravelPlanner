const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const Message = require("../models/Message");
const { JWT_ACCESS_SECRET, FRONTEND_ORIGINS } = require("./env");

function configureSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: FRONTEND_ORIGINS,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Unauthorized"));
      const payload = jwt.verify(token, JWT_ACCESS_SECRET);
      socket.user = { id: payload.sub };
      return next();
    } catch {
      return next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("room:join", ({ roomId }) => {
      socket.join(roomId);
    });

    socket.on("typing:start", ({ roomId }) => {
      socket.to(roomId).emit("typing:start", { roomId, userId: socket.user.id });
    });

    socket.on("typing:stop", ({ roomId }) => {
      socket.to(roomId).emit("typing:stop", { roomId, userId: socket.user.id });
    });

    socket.on("message:send", async ({ roomId, text, trip }) => {
      const message = await Message.create({
        roomId,
        sender: socket.user.id,
        trip: trip || null,
        text,
        readBy: [socket.user.id],
      });

      io.to(roomId).emit("message:new", message);
    });
  });

  return io;
}

module.exports = { configureSocket };
