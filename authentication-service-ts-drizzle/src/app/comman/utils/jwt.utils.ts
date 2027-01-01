// import crypto from "crypto";
// import jwt from "jsonwebtoken";
// import { env } from "../../../env.js";
// import type { StringValue } from "ms";

// export const hashToken = (token: string) =>
//   crypto.createHash("sha256").update(token).digest("hex");

// export interface User {
//   id: string;
//   firstName: string;
//   lastName: string | null;
//   email: string;
//   role: string;
// }

// export const generateAccessToken = (payload: User) => {
//   return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
//     expiresIn: env.JWT_ACCESS_EXPIRES_IN as StringValue,
//   });
// };

// export const verifyAccessToken = (token: string): User => {
//   return jwt.verify(token, env.JWT_ACCESS_SECRET) as User;
// };

// export const generateRefreshToken = (payload: User) => {
//   return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
//     expiresIn: env.JWT_REFRESH_EXPIRES_IN as StringValue, // ✅
//   });
// };

// export const verifyRefreshToken = (token: string): User => {
//   return jwt.verify(token, env.JWT_REFRESH_SECRET) as User;
// };

// export const generateResetToken = () => {
//   const rawToken = crypto.randomBytes(32).toString("hex");
//   const hashedToken = hashToken(rawToken);

//   return { rawToken, hashedToken };
// };

import crypto from "crypto";
import jwt from "jsonwebtoken";
import { env } from "../../../env.js";
import type { StringValue } from "ms";
import { PRIVATE_KEY, PUBLIC_KEY } from "./cert.js";

export const hashToken = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

export interface JWTClaims {
  iss: string;
  sub: string;
  email: string;
  email_verified: string;
  given_name: string;
  name: string;
  family_name?: string; // ✅ sirf ? — no `| undefined`
  picture?: string; // ✅
}

// ─── Access Token — RSA (RS256) ───────────────────────────────────────────────
export const generateAccessToken = (payload: JWTClaims) => {
  return jwt.sign(payload, PRIVATE_KEY, {
    algorithm: "RS256",
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as StringValue,
  });
};

export const verifyAccessToken = (token: string): JWTClaims => {
  return jwt.verify(token, PUBLIC_KEY, {
    algorithms: ["RS256"],
  }) as JWTClaims;
};

// ─── Refresh Token — HMAC (HS256) — alag secret ──────────────────────────────
export const generateRefreshToken = (payload: JWTClaims) => {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    algorithm: "HS256",
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as StringValue,
  });
};

export const verifyRefreshToken = (token: string): JWTClaims => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET, {
    algorithms: ["HS256"],
  }) as JWTClaims;
};

// ─── Reset Token ──────────────────────────────────────────────────────────────
export const generateResetToken = () => {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = hashToken(rawToken);
  return { rawToken, hashedToken };
};
