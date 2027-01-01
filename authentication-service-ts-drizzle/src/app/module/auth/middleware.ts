import type { Request, Response, NextFunction } from "express";
import ApiError from "../../comman/utils/api.error.js";
import { verifyAccessToken } from "../../comman/utils/jwt.utils.js";
import { db } from "../../../db/index.js";
import { usersTable } from "../../../db/schema.js";
import { eq } from "drizzle-orm";
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let token;

  if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) throw ApiError.unauthorized("Not authenticated");
  let decode;
  try {
    decode = verifyAccessToken(token);
  } catch {
    throw ApiError.unauthorized("Access token expired or invalid");
  }

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, decode.sub));

  if (!user) throw ApiError.unauthorized("User not found");

  // @ts-ignore
  req.user = {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
  };
  next();
};
