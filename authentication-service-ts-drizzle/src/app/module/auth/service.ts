import { and, eq, gt } from "drizzle-orm";
import { db } from "../../../db/index.js";
import { usersTable } from "../../../db/schema.js";
import type { RegisterInput } from "./dto/register.dto.js";
import ApiError from "../../comman/utils/api.error.js";
import bcrypt from "bcryptjs";
import {
  generateAccessToken,
  generateResetToken,
  hashToken,
  generateRefreshToken,
  verifyRefreshToken,
  type JWTClaims,
} from "../../comman/utils/jwt.utils.js";
import {
  sendResetPasswordEmail,
  sendVerificationEmail,
} from "../../comman/utils/email.js";
import type { SignInInput } from "./dto/signIn.dto.js";
import type { RefreshTokenInput } from "./dto/refresh.token.dto.js";
import type { ForgotPasswordInput } from "./dto/forgot.password.dto.js";
import type { ResetPasswordInput } from "./dto/reset.password.dto.js";
import { env } from "../../../env.js";

export const registers = async ({
  firstName,
  lastName,
  email,
  password,
}: RegisterInput) => {
  const user = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email));

  if (user.length > 0) throw ApiError.conflict("User already exist");

  const hashedPassword = await bcrypt.hash(password, 12);
  const { rawToken, hashedToken } = generateResetToken();

  const [newUser] = await db
    .insert(usersTable)
    .values({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      emailVerificationToken: hashedToken,
    })
    .returning({
      id: usersTable.id,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      email: usersTable.email,
    });

  await sendVerificationEmail(email, rawToken);
  return newUser;
};
export const signIn = async ({ email, password }: SignInInput) => {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email))
    .limit(1);

  if (!user) throw ApiError.unauthorized("Invalid email or password");
  if (!user.password) throw ApiError.unauthorized("Invalid email or password");

  const isMatchPassword = await bcrypt.compare(password, user.password);
  if (!isMatchPassword)
    throw ApiError.unauthorized("Invalid email or password");

  if (!user.emailVerified)
    throw ApiError.forbidden("Please verify your email berfore logging in");
  const claims: JWTClaims = {
    iss: env.ISSUER_URL,
    sub: user.id,
    email: user.email,
    email_verified: String(user.emailVerified),

    given_name: user.firstName,
    name: [user.firstName, user.lastName].filter(Boolean).join(" "),

    // null check — sirf tab add karo jab value ho
    ...(user.lastName && { family_name: user.lastName }),
    ...(user.profileImageUrl && { picture: user.profileImageUrl }),
  };
  const accessToken = generateAccessToken(claims);
  const refreshToken = generateRefreshToken(claims);
  await db
    .update(usersTable)
    .set({ refreshToken: hashToken(refreshToken) })
    .where(eq(usersTable.email, email));

  return { user: claims, accessToken, refreshToken };
};

export const logout = async (userId: string) => {
  await db
    .update(usersTable)
    .set({ refreshToken: null })
    .where(eq(usersTable.id, userId));
};

export const verifyEmail = async (token: string) => {
  const hasToken = hashToken(token);

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.emailVerificationToken, hasToken))
    .limit(1);

  if (!user) ApiError.badRequest("Invalid or expired verification token");

  const [updatedUser] = await db
    .update(usersTable)
    .set({ emailVerified: true, emailVerificationToken: "" })
    .where(eq(usersTable.emailVerificationToken, hasToken))
    .returning({ id: usersTable.id });

  return updatedUser;
};

export const refreshToken = async ({ email, token }: RefreshTokenInput) => {
  if (!token.trim()) throw ApiError.unauthorized("Refresh token missing");
  try {
    verifyRefreshToken(token);
  } catch {
    throw ApiError.unauthorized("Refresh token expired or invalid");
  }
  const [user] = await db
    .select()
    .from(usersTable)
    .where(
      and(
        eq(usersTable.email, email),
        eq(usersTable.refreshToken, hashToken(token)), // ✅ token bhi match karo
      ),
    )
    .limit(1);
  if (!user) throw ApiError.unauthorized("Invalid refresh token");
  console.log(user);
  const claims: JWTClaims = {
    iss: env.ISSUER_URL,
    sub: user.id,
    email: user.email,
    email_verified: String(user.emailVerified),
    given_name: user.firstName,
    name: [user.firstName, user.lastName].filter(Boolean).join(" "),

    // null check — sirf tab add karo jab value ho
    ...(user.lastName && { family_name: user.lastName }),
    ...(user.profileImageUrl && { picture: user.profileImageUrl }),
  };
  const accessToken = generateAccessToken(claims);
  const newRefreshToken = generateRefreshToken(claims);

  await db
    .update(usersTable)
    .set({ refreshToken: newRefreshToken })
    .where(eq(usersTable.email, email));
  return { accessToken, refreshToken: newRefreshToken };
};

export const forgotPassword = async ({ email }: ForgotPasswordInput) => {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email))
    .limit(1);
  if (!user) throw ApiError.notFound("No account with that email");

  const { rawToken, hashedToken } = generateResetToken();
  await db
    .update(usersTable)
    .set({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: new Date(Date.now() + 15 * 60 * 1000),
    })
    .where(eq(usersTable.email, email));

  try {
    await sendResetPasswordEmail(email, rawToken);
  } catch (err) {
    //@ts-ignore
    console.error("Failed to send reset email:", err?.message);
  }
};
export const resetPassword = async (
  token: string,
  { password }: ResetPasswordInput,
) => {
  if (!token.trim()) throw ApiError.badRequest("Token Required");

  const [user] = await db
    .select()
    .from(usersTable)
    .where(
      and(
        eq(usersTable.resetPasswordToken, hashToken(token)),
        gt(usersTable.resetPasswordExpires, new Date()),
      ),
    )
    .limit(1);
  if (!user) throw ApiError.badRequest("Invalid or expired reset token");
  // ✅ password hash karo
  const hashedPassword = await bcrypt.hash(password, 12);

  await db
    .update(usersTable)
    .set({
      password: hashedPassword,
      resetPasswordToken: null,
      resetPasswordExpires: null,
    })
    .where(eq(usersTable.id, user.id));
};
export const getMe = async (userId: string) => {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, userId));
  if (!user) throw ApiError.notFound("User not found");
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    email: user.email,
  };
};
