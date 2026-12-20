import type { Payment } from "#payment/domain/entities/payment.entity.js";

export interface PaymentIdentityResponseDTO {
  id: number;
}

export function paymentIdentityToResponseMapper(
  data: Payment,
): PaymentIdentityResponseDTO {
  return {
    id: data.id,
  };
}
