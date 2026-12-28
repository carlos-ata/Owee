import type { PaymentCreateSchema } from "#payment/infrastructure/http/schemas/payment-create.schema.js";
import type { PaymentPersonalCreateSchema } from "#payment/infrastructure/http/schemas/payment-personal-create.schema.js";
import type { PaymentCreateDTO } from "#payment/application/dto/payment-create.dto.js";

export function paymentCreateToDomainMapper(
  data: PaymentCreateSchema | PaymentPersonalCreateSchema,
): PaymentCreateDTO {
  return {
    amount: data.payment.amount,
    creditorId: data.payment.creditorId ?? null,
    details: data.payment.debts.map((debt) => ({
      debtId: debt.debtId,
      amount: debt.amount,
    })),
  };
}
