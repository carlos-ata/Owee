import type { CounterpartyBalanceDetailGetSchema } from "#balance/infrastructure/http/schemas/counterparty-balance-detail-get.schema.js";
import type { CounterpartyBalanceDetailGetDTO } from "#balance/application/dto/counterparty-balance-detail-get.dto.js";
import type { PartyIdSchema } from "#infrastructure/http/schemas/party-id.schema.js";

export function counterpartyBalanceDetailGetToDomainMapper(
  data: PartyIdSchema & CounterpartyBalanceDetailGetSchema,
): CounterpartyBalanceDetailGetDTO {
  return {
    partyId: data.partyId ?? null,
    type: data.type,
  };
}
