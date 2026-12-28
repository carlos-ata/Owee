import type { PartyIdSchema } from "#infrastructure/http/schemas/party-id.schema.js";
import type { PaymentCounterpartyBalanceGetDTO } from "#payment/application/dto/payment-counterparty-balance-get.dto.js";

export function paymentSummaryGetToDomainMapper(
  party: PartyIdSchema,
): PaymentCounterpartyBalanceGetDTO {
  return {
    partyId: party.partyId ?? null,
  };
}
