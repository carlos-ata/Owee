import type { PrismaPaymentDetailRow } from "#payment/infrastructure/repositories/types/payment.types.js";
import { PaymentDetail } from "#payment/domain/entities/payment-detail.entity.js";

export function paymentDetailToDomainMapper(
  data: PrismaPaymentDetailRow,
): PaymentDetail {
  return PaymentDetail.reconstitute({
    id: data.id,
    paymentId: data.paymentId,
    debtId: data.debtId,
    amount: data.amount,
  });
}
