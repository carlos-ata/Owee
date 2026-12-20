import type { DebtType } from "#debt/domain/entities/debt.entity.js";
import type { Balance } from "#balance/domain/entities/balance.entity.js";
import type { CounterpartyBalance } from "#balance/domain/entities/counterparty-balance.entity.js";
import type { CounterpartyBalanceDetail } from "#balance/domain/entities/counterparty-balance-detail.entity.js";

export interface IBalanceRepository {
  getBalance(userId: string): Promise<Balance>;
  getBalanceByPerson(userId: string): Promise<CounterpartyBalance[]>;
  getBalanceDetailByPerson(
    userId: string,
    partyId: string | null,
    type: DebtType,
  ): Promise<CounterpartyBalanceDetail>;
  getUnifiedBalanceByPerson(
    userId: string,
    partyId: string,
  ): Promise<CounterpartyBalanceDetail>;
}
