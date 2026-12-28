import type { DebtType } from "#debt/domain/entities/debt.entity.js";

export interface CounterpartyBalanceDetailGetDTO {
  partyId: string | null;
  type: DebtType;
}
