import z from "zod";
import BaseDto from "../../../comman/dto/base.dto.js";

const forgotPasswordSchema = z.object({
  email: z
    .string({ error: "Email required hai" })
    .pipe(z.email("Valid email do")),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

class ForgotPasswordDto extends BaseDto<typeof forgotPasswordSchema.shape> {
  constructor() {
    super(forgotPasswordSchema);
  }
}

export default new ForgotPasswordDto();
