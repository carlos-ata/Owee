import type { PaymentNewData } from "#payment/domain/entities/payment.entity.js";

import type { Numeric } from "@prisma/orm-postgres/target/codec-types";

export function paymentCreateToDbMapper(data: PaymentNewData) {
  return {
    amount: data.amount as Numeric<12, 2>,
    creatorId: data.creatorId,
    debtorId: data.debtorId,
    creditorId: data.creditorId,
    isConfirmed: data.isConfirmed,
    status: data.status,
    createdAt: data.createdAt,
    updatedAt: data.createdAt,
  };
}
