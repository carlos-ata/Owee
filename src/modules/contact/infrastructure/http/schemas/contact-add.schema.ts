import { z } from "zod";

export const contactAddSchema = z.object({
  contact: z.object({
    addresseeId: z.string().min(1, "El destinatario es obligatorio"),
  }),
});

export type ContactAddSchema = z.infer<typeof contactAddSchema>;
