import { z } from "zod";

export const contactIdentitySchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type ContactIdentitySchema = z.infer<typeof contactIdentitySchema>;
