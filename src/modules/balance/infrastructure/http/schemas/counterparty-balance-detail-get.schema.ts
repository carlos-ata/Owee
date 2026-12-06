import { z } from "zod";
import { DebtType } from "#debt/domain/entities/debt.entity.js";

export const counterpartyBalanceDetailGetSchema = z.object({
  type: z.enum(DebtType),
});

export type CounterpartyBalanceDetailGetSchema = z.infer<
  typeof counterpartyBalanceDetailGetSchema
>;
