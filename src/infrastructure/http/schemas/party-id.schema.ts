import { z } from "zod";

export const partyIdSchema = z.object({
  partyId: z.string().min(1),
});

export type PartyIdSchema = z.infer<typeof partyIdSchema>;
