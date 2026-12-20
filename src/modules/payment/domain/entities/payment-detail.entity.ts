import type { DebtType } from "#debt/domain/entities/debt.entity.js";

export interface PaymentDetailProps {
  id: number;
  paymentId: number;
  debtId: number;
  amount: string;
}

export interface PaymentDetailCreateProps {
  debtId: number;
  amount: string;
  type: DebtType;
}

export class PaymentDetail {
  public readonly id: number;
  public paymentId: number;
  public debtId: number;
  public amount: string;

  private constructor(props: PaymentDetailProps) {
    this.id = props.id;
    this.paymentId = props.paymentId;
    this.debtId = props.debtId;
    this.amount = props.amount;
  }

  static reconstitute(props: PaymentDetailProps): PaymentDetail {
    return new PaymentDetail(props);
  }
}
