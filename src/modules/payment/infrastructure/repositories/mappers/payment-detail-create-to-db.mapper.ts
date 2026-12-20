import type { PaymentDetailCreateProps } from "#payment/domain/entities/payment-detail.entity.js";

import type { Numeric } from "@prisma/orm-postgres/target/codec-types";

export function paymentDetailCreateToDbMapper(
  paymentId: number,
  data: PaymentDetailCreateProps,
) {
  return {
    paymentId,
    debtId: data.debtId,
    amount: data.amount as Numeric<12, 2>,
  };
}
