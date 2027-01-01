import { Router } from "express";
import * as oidc from "./controller.js";
import { validate } from "../../comman/middleware/validate.middleware.js";
import createClientDto from "./dto/create.client.dto.js";
import oidcLoginDto from "./dto/oidc.login.dto.js";
import tokenExchangeDto from "./dto/token.exchange.dto.js";
const router = Router();

router.get("/.well-known/openid-configuration", oidc.discovery);
router.get("/.well-known/jwks.json", oidc.jwks);
router.get("/oauth/authorize", oidc.authorize);
router.get("/oauth/register", oidc.sendRegisterFile);
router.get("/oauth/dashboard", oidc.sendDashboardFile);

router.post("/oauth/client", validate(createClientDto), oidc.createClient);
router.post("/oauth/login", validate(oidcLoginDto), oidc.login);
router.post("/oauth/token", validate(tokenExchangeDto), oidc.token);

export default router;
