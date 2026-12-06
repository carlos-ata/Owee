import type { CounterpartyBalanceDetail } from "#balance/domain/entities/counterparty-balance-detail.entity.js";

export function counterpartyBalanceDetailGetToResponseDto(
  data: CounterpartyBalanceDetail,
) {
  return {
    outstandingAmount: data.outstandingAmount,
    concepts: data.concepts.map((concept) => ({
      id: concept.id,
      type: concept.type,
      description: concept.description,
      amount: concept.amount,
      paidAmount: concept.paidAmount,
      remainingAmount: concept.remainingAmount,
      date: concept.date,
      paymentDetails: concept.paymentDetails.map((paymentDetail) => ({
        id: paymentDetail.id,
        paymentId: paymentDetail.paymentId,
        debtId: paymentDetail.debtId,
        amount: paymentDetail.amount,
      })),
    })),
  };
}
