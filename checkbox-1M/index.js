import http from "http";

import express from "express";
import path from "path";
import { Server } from "socket.io";
import { publisher, redis, subscriber } from "./redis-connection.js";

const CHECKBOX_SIZE = 100;
const CHECKBOX_STATE_KEY = "checkbox-state";
const rateLimittingHasMap = new Map();

async function main() {
  const PORT = process.env.PORT ?? 8000;
  const app = express();
  app.use(express.static(path.resolve("./public")));

  const server = http.createServer(app);
  const io = new Server();

  await subscriber.subscribe("internal-server:checkbox:change");
  subscriber.on("message", (channel, message) => {
    if (channel === "internal-server:checkbox:change") {
      const { index, checked } = JSON.parse(message);
      io.emit("server:checkbox:change", { index, checked });
    }
  });

  io.attach(server);
  io.on("connection", (socket) => {
    console.log(`socket connected`, { id: socket.id });
    socket.on("client:checkbox:change", async (data) => {
      const lastOperationTime = rateLimittingHasMap.get(socket.id);
      if (lastOperationTime) {
        const timeElapsed = Date.now() - lastOperationTime;
        if (timeElapsed < 5.5 * 1000) {
          socket.emit("server:error", { error: "Please Wait" });
          return;
        }
      }
      rateLimittingHasMap.set(socket.id, Date.now());
      const existingData = await redis.get(CHECKBOX_STATE_KEY);
      if (existingData) {
        const remoteData = JSON.parse(existingData);
        remoteData[data.index] = data.checked;
        redis.set(CHECKBOX_STATE_KEY, JSON.stringify(remoteData));
      } else {
        redis.set(
          CHECKBOX_STATE_KEY,
          JSON.stringify(new Array(CHECKBOX_SIZE).fill(false)),
        );
      }
      await publisher.publish(
        "internal-server:checkbox:change",
        JSON.stringify(data),
      );
    });
  });

  app.get("/health", (req, res) => {
    return res.json({ success: true, healthy: true });
  });

  app.get("/checkboxes", async (req, res) => {
    const existingData = await redis.get(CHECKBOX_STATE_KEY);
    if (existingData) {
      return res.json({ checkboxes: JSON.parse(existingData) });
    }
    return res.json({ checkboxes: new Array(CHECKBOX_SIZE).fill(false) });
  });

  server.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

main();
