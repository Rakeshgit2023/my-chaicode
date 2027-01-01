import { env } from "../../../env.js";
import type { Request, Response } from "express";
import * as oidcService from "./service.js";
import { PUBLIC_KEY } from "../../comman/utils/cert.js";
import jose from "node-jose";
import path from "node:path";
import ApiResponse from "../../comman/utils/api.response.js";
import fs from "fs";

export const discovery = (_req: Request, res: Response) => {
  const base = env.ISSUER_URL;
  res.json({
    issuer: base,
    authorization_endpoint: `${base}/oauth/authorize`,
    token_endpoint: `${base}/oauth/token`,
    userinfo_endpoint: `${base}/api/auth/me`,
    jwks_uri: `${base}/.well-known/jwks.json`,
  });
};

export const jwks = async (_req: Request, res: Response) => {
  const key = await jose.JWK.asKey(PUBLIC_KEY, "pem");
  return res.json({ keys: [key.toJSON()] });
};

export const authorize = async (req: Request, res: Response) => {
  const isClient = await oidcService.verifyClient(req.query);
  return isClient
    ? res.sendFile(path.resolve("public", "login.html"))
    : res.sendFile(path.resolve("public", "error.html"));
};

export const sendRegisterFile = (_req: Request, res: Response) => {
  return res.sendFile(path.resolve("public", "register.html"));
};

export const sendDashboardFile = (_req: Request, res: Response) => {
  const filePath = path.resolve("public", "dashboard.html");
  console.log("Path:", filePath);
  console.log("Exists:", fs.existsSync(filePath));
  return res.sendFile(filePath);
};

export const createClient = async (req: Request, res: Response) => {
  const clientIds = await oidcService.createClient(req.body);
  ApiResponse.ok(res, "Client created successfully", clientIds);
};

export const login = async (req: Request, res: Response) => {
  const code = await oidcService.login(req.body);
  ApiResponse.ok(res, "Authorization code generated", code);
};

export const token = async (req: Request, res: Response) => {
  const tokens = await oidcService.exchangeToken(req.body);
  ApiResponse.ok(res, "Token exchange", tokens);
};
