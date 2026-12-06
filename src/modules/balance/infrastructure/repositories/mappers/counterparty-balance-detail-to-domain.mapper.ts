import type { PaymentDetailRow } from "#payment/infrastructure/repositories/types/payment.types.js";
import type { DebtBalanceRow } from "#modules/balance/infrastructure/repositories/types/debt-balance.types.js";

import { CounterpartyBalanceDetail } from "#balance/domain/entities/counterparty-balance-detail.entity.js";
import { DebtBalance } from "#balance/domain/entities/debt-balance.entity.js";

import { resolveDebtType } from "#balance/domain/services/debt.services.js";

export function counterpartyBalanceDetailToDomainMapper(
  userId: string,
  debts: DebtBalanceRow[],
  payments: PaymentDetailRow[],
): CounterpartyBalanceDetail {
  const paymentsByDebt = Map.groupBy(payments, (payment) => payment.debt_id);

  const concepts = debts.map((debt) =>
    DebtBalance.reconstitute({
      id: debt.id,
      type: resolveDebtType(userId, debt.debtor_id, debt.creditor_id),
      description: debt.description,
      amount: debt.amount,
      paidAmount: debt.paid_amount,
      remainingAmount: debt.remaining_amount,
      date: debt.created_at,
      paymentDetails: (paymentsByDebt.get(debt.id) ?? []).map((payment) => ({
        id: payment.id,
        paymentId: payment.payment_id,
        debtId: payment.debt_id,
        amount: payment.amount,
      })),
    }),
  );

  return CounterpartyBalanceDetail.fromConcepts(userId, concepts);
}
