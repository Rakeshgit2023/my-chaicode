import { Router } from "express";
import * as controller from "./controller.js";
import { validate } from "../../comman/middleware/validate.middleware.js";
import RegisterDto from "./dto/register.dto.js";
import signInDto from "./dto/signIn.dto.js";
import { authenticate } from "./middleware.js";
import refreshTokenDto from "./dto/refresh.token.dto.js";
import forgotPasswordDto from "./dto/forgot.password.dto.js";
import resetPasswordDto from "./dto/reset.password.dto.js";
const router = Router();

router.post("/register", validate(RegisterDto), controller.register);
router.post("/login", validate(signInDto), controller.signIn);
router.get("/logout", authenticate, controller.logout);
router.get("/verify-email/:token", controller.verifyEmail);
router.post(
  "/refresh-token",
  validate(refreshTokenDto),
  controller.refreshToken,
);

router.post(
  "/forgot-password",
  validate(forgotPasswordDto),
  controller.forgotPassword,
);
router.put(
  "/reset-password/:token",
  validate(resetPasswordDto),
  controller.resetPassword,
);
router.get("/me", authenticate, controller.getMe);
export default router;
