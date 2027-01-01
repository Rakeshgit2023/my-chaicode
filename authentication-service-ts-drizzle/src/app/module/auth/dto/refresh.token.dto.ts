import z from "zod";
import BaseDto from "../../../comman/dto/base.dto.js";

const refreshTokenSchema = z.object({
  email: z.email({ error: "Email Id required" }),
  token: z.string({ error: "Refresh token required" }),
});

export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;

class RefreshTokenDto extends BaseDto<typeof refreshTokenSchema.shape> {
  constructor() {
    super(refreshTokenSchema);
  }
}

export default new RefreshTokenDto();
