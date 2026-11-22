import { z } from "zod";
import { DebtType } from "#debt/domain/entities/debt.entity.js";

export const counterpartyBalanceDetailGetSchema = z.object({
  partyId: z.string().min(1),
  type: z.enum(DebtType),
});

export type CounterpartyBalanceDetailGetSchema = z.infer<
  typeof counterpartyBalanceDetailGetSchema
>;
