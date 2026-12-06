import { z } from "zod";
import { DebtType } from "#debt/domain/entities/debt.entity.js";

export const counterpartyBalanceDetailGetSchema = z.object({
  type: z.enum(DebtType),
});

export const partyIdSchema = z.object({
  partyId: z.string().min(1),
});

export type CounterpartyBalanceDetailGetSchema = z.infer<
  typeof counterpartyBalanceDetailGetSchema
>;

export type PartyIdSchema = z.infer<typeof partyIdSchema>;
