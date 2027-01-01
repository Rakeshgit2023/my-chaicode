import z from "zod";
import BaseDto from "../../../comman/dto/base.dto.js";

const signInSchema = z.object({
  email: z.email("Valid email do"),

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

export type SignInInput = z.infer<typeof signInSchema>;

class SignInDto extends BaseDto<typeof signInSchema.shape> {
  constructor() {
    super(signInSchema);
  }
}

export default new SignInDto();
