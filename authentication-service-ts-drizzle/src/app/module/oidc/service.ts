import { and, eq, gt } from "drizzle-orm";
import { db } from "../../../db/index.js";
import {
  authorizationCodesTable,
  oauthClientsTable,
  usersTable,
} from "../../../db/schema.js";
import {
  generateAccessToken,
  generateRefreshToken,
  generateResetToken,
  hashToken,
  type JWTClaims,
} from "../../comman/utils/jwt.utils.js";
import type { CreateClientInput } from "./dto/create.client.dto.js";
import type { OidcLoginInput } from "./dto/oidc.login.dto.js";
import ApiError from "../../comman/utils/api.error.js";
import bcrypt from "bcryptjs";
import type { TokenExchangeInput } from "./dto/token.exchange.dto.js";
import { env } from "../../../env.js";

export const verifyClient = async ({
  client_id,
  redirect_uri,
}: {
  client_id?: string;
  redirect_uri?: string;
}) => {
  if (!client_id) return false;
  if (!redirect_uri) return false;

  const [client] = await db
    .select()
    .from(oauthClientsTable)
    .where(eq(oauthClientsTable.clientId, hashToken(client_id)))
    .limit(1);

  if (!client) return false;

  if (!(client.redirectUris as string[]).includes(redirect_uri)) return false;

  return true;
};

export const createClient = async ({
  name,
  description,
  redirectUris,
}: CreateClientInput) => {
  const { rawToken: clientIdRowToken, hashedToken: clientIdHashToken } =
    generateResetToken();
  const { rawToken: clientSecretRowToken, hashedToken: clientSecretHashToken } =
    generateResetToken();

  await db.insert(oauthClientsTable).values({
    clientId: clientIdHashToken,
    clientSecret: clientSecretHashToken,
    name,
    description,
    redirectUris,
  });

  return { clientId: clientIdRowToken, clientSecret: clientSecretRowToken };
};

export const login = async ({
  email,
  password,
  client_id,
  redirect_uri,
}: OidcLoginInput) => {
  // 1. Client verify karo
  const [client] = await db
    .select()
    .from(oauthClientsTable)
    .where(eq(oauthClientsTable.clientId, hashToken(client_id)))
    .limit(1);

  if (!client) throw ApiError.badRequest("Invalid client_id");

  if (!(client.redirectUris as string[]).includes(redirect_uri))
    throw ApiError.badRequest("Invalid redirect_uri");

  // 2. User verify karo
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email))
    .limit(1);
  if (!user || !user.password)
    throw ApiError.unauthorized("Invalid email or password");
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw ApiError.unauthorized("Invalid email or password");

  if (!user.emailVerified)
    throw ApiError.forbidden("Please verify your email before logging in");

  // 3. Authorization code generate karo
  const { rawToken: code, hashedToken: hashedCode } = generateResetToken();

  await db.insert(authorizationCodesTable).values({
    code: hashedCode,
    clientId: hashToken(client_id), // hashed clientId reference
    userId: user.id,
    redirectUri: redirect_uri,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
  });

  return { code };
};

export const exchangeToken = async ({
  grant_type,
  code,
  redirect_uri,
  client_id,
  client_secret,
}: TokenExchangeInput) => {
  if (grant_type !== "authorization_code")
    throw ApiError.badRequest("Unsupported grant_type");

  // 1. Client verify karo
  const [client] = await db
    .select()
    .from(oauthClientsTable)
    .where(
      and(
        eq(oauthClientsTable.clientId, hashToken(client_id)),
        eq(oauthClientsTable.clientSecret, hashToken(client_secret)),
      ),
    )
    .limit(1);

  if (!client)
    throw ApiError.unauthorized("Invalid client_id or client_secret");

  // 3. Code verify karo
  const [authCode] = await db
    .select()
    .from(authorizationCodesTable)
    .where(
      and(
        eq(authorizationCodesTable.code, hashToken(code)),
        eq(authorizationCodesTable.clientId, hashToken(client_id)),
        gt(authorizationCodesTable.expiresAt, new Date()),
      ),
    )
    .limit(1);

  if (!authCode) throw ApiError.unauthorized("Invalid or expired code");

  if (authCode.redirectUri !== redirect_uri)
    throw ApiError.badRequest("redirect_uri mismatch");

  // 4. Code delete karo — one time use
  await db
    .delete(authorizationCodesTable)
    .where(eq(authorizationCodesTable.id, authCode.id));

  // 5. User fetch karo
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, authCode.userId))
    .limit(1);

  if (!user) throw ApiError.notFound("User not found");

  // 6. Claims banao
  const claims: JWTClaims = {
    iss: env.ISSUER_URL,
    sub: user.id,
    email: user.email,
    email_verified: String(user.emailVerified),
    given_name: user.firstName,
    name: [user.firstName, user.lastName].filter(Boolean).join(" "),
    ...(user.lastName && { family_name: user.lastName }),
    ...(user.profileImageUrl && { picture: user.profileImageUrl }),
  };

  // 7. Tokens generate karo
  const accessToken = generateAccessToken(claims);
  const refreshToken = generateRefreshToken(claims);

  return {
    access_token: accessToken,
    token_type: "Bearer",
    refresh_token: refreshToken,
  };
};
