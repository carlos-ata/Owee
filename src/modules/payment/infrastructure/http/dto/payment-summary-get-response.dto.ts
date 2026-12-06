import type { CounterpartyBalanceDetail } from "#balance/domain/entities/counterparty-balance-detail.entity.js";

export function paymentSummaryGetToResponseDto(
  data: CounterpartyBalanceDetail,
) {
  return {
    outstandingAmount: data.outstandingAmount,
    concepts: data.concepts.map((concept) => ({
      id: concept.id,
      type: concept.type,
      description: concept.description,
      remainingAmount: concept.remainingAmount,
      date: concept.date,
    })),
  };
}
