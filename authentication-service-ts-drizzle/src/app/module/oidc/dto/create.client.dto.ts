import z from "zod";
import BaseDto from "../../../comman/dto/base.dto.js";

const createClientSchema = z.object({
  name: z.string({ error: "Application name required" }),
  description: z.string().optional(),
  redirectUris: z
    .array(z.string().url("Valid URL do"))
    .min(1, "Kam se kam ek redirect URI do"),
});

export type CreateClientInput = z.infer<typeof createClientSchema>;

class CreateClientDto extends BaseDto<typeof createClientSchema.shape> {
  constructor() {
    super(createClientSchema);
  }
}

export default new CreateClientDto();
