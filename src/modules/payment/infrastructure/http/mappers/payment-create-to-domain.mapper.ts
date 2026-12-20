import type { PaymentCreateSchema } from "#payment/infrastructure/http/schemas/payment-create.schema.js";
import type { PaymentCreateDTO } from "#payment/application/dto/payment-create.dto.js";

export function paymentCreateToDomainMapper(
  data: PaymentCreateSchema,
): PaymentCreateDTO {
  return {
    amount: data.payment.amount,
    creditorId: data.payment.creditorId,
    details: data.payment.debts.map((debt) => ({
      debtId: debt.debtId,
      amount: debt.amount,
    })),
  };
}
