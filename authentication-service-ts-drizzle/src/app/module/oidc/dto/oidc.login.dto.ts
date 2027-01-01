import z from "zod";
import BaseDto from "../../../comman/dto/base.dto.js";

const oidcLoginSchema = z.object({
  email: z.string({ error: "Email required" }).pipe(z.email("Valid email do")),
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
  client_id: z.string({ error: "client_id required" }),
  redirect_uri: z.url("Valid URL do"),
});

export type OidcLoginInput = z.infer<typeof oidcLoginSchema>;

class OidcLoginDto extends BaseDto<typeof oidcLoginSchema.shape> {
  constructor() {
    super(oidcLoginSchema);
  }
}

export default new OidcLoginDto();
