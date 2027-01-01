import express from "express";
import type { Application } from "express";
import authRoute from "./module/auth/route.js";
import oidcRoute from "./module/oidc/routes.js";
import { errorHandler } from "./comman/middleware/error.middleware.js";
import path from "node:path";
export const createExressApllication = (): Application => {
  const app = express();
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  // app.use(express.static(path.resolve("public")));

  app.get("/", (_, res) => {
    res.send("Welcome to the Authentication Service!");
  });

  app.get("/health", (_, res) => {
    res.status(200).json({ status: "ok", healthy: true });
  });

  app.use("/api/auth", authRoute);
  app.use("/", oidcRoute);

  app.use(errorHandler);

  return app;
};
