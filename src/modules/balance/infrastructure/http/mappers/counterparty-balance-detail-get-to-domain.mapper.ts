import type { CounterpartyBalanceDetailGetSchema } from "#balance/infrastructure/http/schemas/counterparty-balance-detail-get.schema.js";
import type { CounterpartyBalanceDetailGetDTO } from "#balance/application/dto/counterparty-balance-detail-get.dto.js";

export function counterpartyBalanceDetailGetToDomainMapper(
  data: CounterpartyBalanceDetailGetSchema,
): CounterpartyBalanceDetailGetDTO {
  return {
    partyId: data.partyId,
    type: data.type,
  };
}
