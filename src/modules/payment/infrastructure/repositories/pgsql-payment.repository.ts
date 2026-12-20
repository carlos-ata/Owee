import type { db as DbInstance } from "#prisma/db.js";
import type { IPaymentRepository } from "#payment/domain/repositories/payment.repository.js";

import type {
  Payment,
  PaymentNewData,
} from "#payment/domain/entities/payment.entity.js";

import { paymentCreateToDbMapper } from "#payment/infrastructure/repositories/mappers/payment-create-to-db.mapper.js";
import { paymentDetailCreateToDbMapper } from "#payment/infrastructure/repositories/mappers/payment-detail-create-to-db.mapper.js";
import { paymentToDomainMapper } from "#payment/infrastructure/repositories/mappers/payment-to-domain.mapper.js";

interface Deps {
  db: typeof DbInstance;
}

export default class PgSqlPaymentRepository implements IPaymentRepository {
  private readonly db: typeof DbInstance;

  constructor(deps: Deps) {
    this.db = deps.db;
  }

  async create(data: PaymentNewData): Promise<Payment> {
    return this.db.transaction(async (tx) => {
      const payment = await tx.orm.public.Payment.create(
        paymentCreateToDbMapper(data),
      );

      const details = await tx.orm.public.PaymentDetail.createAll(
        data.details.map((detail) =>
          paymentDetailCreateToDbMapper(payment.id, detail),
        ),
      );

      return paymentToDomainMapper(payment, details);
    });
  }
}
