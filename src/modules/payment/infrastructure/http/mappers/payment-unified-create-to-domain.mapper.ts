import type { PaymentUnifiedCreateSchema } from "#payment/infrastructure/http/schemas/payment-unified-create.schema.js";
import type { PaymentUnifiedCreateDTO } from "#payment/application/dto/payment-unified-create.dto.js";

export function paymentUnifiedCreateToDomainMapper(
  data: PaymentUnifiedCreateSchema,
): PaymentUnifiedCreateDTO {
  return {
    amount: data.payment.amount,
    creditorId: data.payment.creditorId,
  };
}
