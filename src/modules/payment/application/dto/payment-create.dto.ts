import type { PaymentDetailDTO } from "#payment/application/dto/payment-detail-create.dto.js";

export interface PaymentCreateDTO {
  amount: string;
  creditorId: string;
  details: PaymentDetailDTO[];
}
