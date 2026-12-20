import type {
  PrismaPaymentRow,
  PrismaPaymentDetailRow,
} from "#payment/infrastructure/repositories/types/payment.types.js";
import { Payment } from "#payment/domain/entities/payment.entity.js";
import { paymentDetailToDomainMapper } from "#payment/infrastructure/repositories/mappers/payment-detail-to-domain.mapper.js";

export function paymentToDomainMapper(
  data: PrismaPaymentRow,
  details: PrismaPaymentDetailRow[],
): Payment {
  return Payment.reconstitute({
    id: data.id,
    amount: data.amount,
    isConfirmed: data.isConfirmed,
    creatorId: data.creatorId,
    debtorId: data.debtorId,
    creditorId: data.creditorId,
    status: data.status,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    details: details.map(paymentDetailToDomainMapper),
  });
}
