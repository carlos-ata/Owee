import type {
  CounterpartyBalanceDetailGetSchema,
  PartyIdSchema,
} from "#balance/infrastructure/http/schemas/counterparty-balance-detail-get.schema.js";
import type { CounterpartyBalanceDetailGetDTO } from "#balance/application/dto/counterparty-balance-detail-get.dto.js";

export function counterpartyBalanceDetailGetToDomainMapper(
  data: PartyIdSchema & CounterpartyBalanceDetailGetSchema,
): CounterpartyBalanceDetailGetDTO {
  return {
    partyId: data.partyId,
    type: data.type,
  };
}
