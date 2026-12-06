export interface PaymentDetailProps {
  id: number;
  paymentId: number;
  debtId: number;
  amount: string;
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
