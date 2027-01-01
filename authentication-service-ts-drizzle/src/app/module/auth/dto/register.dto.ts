import z from "zod";
import BaseDto from "../../../comman/dto/base.dto.js";

const registerSchema = z.object({
  firstName: z
    .string({ error: "firstName required hai" })
    .min(2, "First name kam se kam 2 characters ka hona chahiye"),

  lastName: z
    .string({ error: "lastName required hai" })
    .min(2, "Last name kam se kam 2 characters ka hona chahiye"),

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

export type RegisterInput = z.infer<typeof registerSchema>;

class RegisterDto extends BaseDto<typeof registerSchema.shape> {
  constructor() {
    super(registerSchema);
  }
}

export default new RegisterDto();
