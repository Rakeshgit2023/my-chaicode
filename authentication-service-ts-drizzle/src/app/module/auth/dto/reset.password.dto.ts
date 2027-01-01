import z from "zod";
import BaseDto from "../../../comman/dto/base.dto.js";

const resetPasswordSchema = z.object({
  password: z
    .string({ error: "password required hai" })
    .min(8, "Password kam se kam 8 characters ka hona chahiye")
    .regex(/[A-Z]/, "Ek capital letter hona chahiye")
    .regex(/[a-z]/, "Ek small letter hona chahiye")
    .regex(/[0-9]/, "Ek number hona chahiye")
    .regex(
      /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,
      "Ek special character hona chahiye",
    ),
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

class ResetpasswordDto extends BaseDto<typeof resetPasswordSchema.shape> {
  constructor() {
    super(resetPasswordSchema);
  }
}

export default new ResetpasswordDto();
