import type {
  PaymentNewData,
  Payment,
} from "#payment/domain/entities/payment.entity.js";

export interface IPaymentRepository {
  create(payment: PaymentNewData): Promise<Payment>;
}
