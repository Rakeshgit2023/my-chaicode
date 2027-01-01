// dto/token.exchange.dto.ts
import z from "zod";
import BaseDto from "../../../comman/dto/base.dto.js";

const tokenExchangeSchema = z.object({
  grant_type: z.literal("authorization_code"),
  code: z.string({ error: "code required" }),
  redirect_uri: z.url("Valid URL do"),
  client_id: z.string({ error: "client_id required" }),
  client_secret: z.string({ error: "client_secret required" }),
});

export type TokenExchangeInput = z.infer<typeof tokenExchangeSchema>;

class TokenExchangeDto extends BaseDto<typeof tokenExchangeSchema.shape> {
  constructor() {
    super(tokenExchangeSchema);
  }
}

export default new TokenExchangeDto();
