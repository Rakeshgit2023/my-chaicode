import type { Request, Response } from "express";
import * as authService from "./service.js";
import ApiResponse from "../../comman/utils/api.response.js";
import ApiError from "../../comman/utils/api.error.js";

export const register = async (req: Request, res: Response) => {
  const user = await authService.registers(req.body);
  ApiResponse.ok(res, "User registered", user);
};

export const signIn = async (req: Request, res: Response) => {
  const user = await authService.signIn(req.body);
  ApiResponse.created(res, "Login Sucess", user);
};

export const logout = async (req: Request, res: Response) => {
  // @ts-ignore
  await authService.logout(req.user.id);
  ApiResponse.ok(res, "Logout Successfully");
};

export const verifyEmail = async (
  req: Request<{ token: string }>,
  res: Response,
) => {
  const { token } = req.params;
  if (!token)
    throw ApiError.badRequest("Invalid or expired verification token");

  await authService.verifyEmail(token);

  ApiResponse.ok(res, "Email verified successfully");
};

export const refreshToken = async (req: Request, res: Response) => {
  const tokens = await authService.refreshToken(req.body);
  ApiResponse.ok(res, "Token Refreshed", { tokens });
};

export const forgotPassword = async (req: Request, res: Response) => {
  await authService.forgotPassword(req.body);
  ApiResponse.ok(res, "Password reset email sent");
};
export const resetPassword = async (
  req: Request<{ token: string }>,
  res: Response,
) => {
  const { token } = req.params;
  await authService.resetPassword(token, req.body);
  ApiResponse.ok(res, "Password reset successful");
};
export const getMe = async (req: Request, res: Response) => {
  //@ts-ignore
  const user = await authService.getMe(req.user.id);
  ApiResponse.ok(res, "User Information", user);
};
