import { z } from "zod";

const envSchema = z.object({
  // Ye code ek schema define karta hain, Is schema mein hum ek object define karte hain, jisme hum apne environment variables ke naam aur unke types ko specify karte hain.
  PORT: z.string().optional(),
});

function createEnv(env: NodeJS.ProcessEnv) {
  // ye function sara env variable lega mera enviornemnt se
  const safeParseResult = envSchema.safeParse(env); // Sare env variable ko parse krke validate krta hain using envSchema
  if (!safeParseResult.success) throw new Error(safeParseResult.error.message);
  return safeParseResult.data;
}

export const env = createEnv(process.env);
