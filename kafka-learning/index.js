import http from "http";

import express from "express";
import { Server } from "socket.io";
import path from "path";
import { kafkaClient } from "./kafka-client.js";
async function main() {
  const PORT = process.env.PORT ?? 8000;
  const app = express();
  app.use(express.static(path.resolve("./public")));

  const server = http.createServer(app);
  const io = new Server();

  const kafkaProducer = kafkaClient.producer();
  await kafkaProducer.connect();

  const kafkaConsumer = kafkaClient.consumer({
    groupId: "socket-server-${PORT}",
  });
  await kafkaConsumer.connect();

  await kafkaConsumer.subscribe({
    topic: "location-updates",
    fromBeginning: true,
  });

  kafkaConsumer.run({
    eachMessage: async ({ topic, partition, message, heartbeat }) => {
      const data = JSON.parse(message.value.toString());
      console.log(`kafkaConsumer data recived`, { data });
      io.emit("server:location:update", {
        id: data.id,
        latitude: data.latitude,
        longitude: data.longitude,
      });
      await heartbeat();
    },
  });

  io.attach(server);
  io.on("connection", (socket) => {
    console.log(`socket connected`, { id: socket.id }); // message mila frontend se to kafka ko bolna prega ki mujhe kafka pe produce krna hain
    socket.on("client:location:update", async (location) => {
      const { latitude, longitude } = location;
      await kafkaProducer.send({
        topic: "location-updates",
        messages: [
          {
            id: socket.id,
            value: JSON.stringify({ id: socket.id, latitude, longitude }),
          },
        ],
      });
    });
  });

  app.get("/health", (req, res) => {
    return res.json({ healthy: true });
  });

  server.listen(PORT, () => {
    console.log(`Server is nunning on http://localhost:${PORT}`);
  });
}

main();
