import { PaymentDetail } from "#payment/domain/entities/payment-detail.entity.js";

export interface DebtBalanceProps {
  id: number;
  description: string;
  amount: string;
  paidAmount: string;
  remainingAmount: string;
  date: string;
  paymentDetails: PaymentDetail[];
}

export class DebtBalance {
  id: number;
  description: string;
  amount: string;
  paidAmount: string;
  remainingAmount: string;
  date: string;
  paymentDetails: PaymentDetail[];

  constructor(props: DebtBalanceProps) {
    this.id = props.id;
    this.description = props.description;
    this.amount = props.amount;
    this.paidAmount = props.paidAmount;
    this.remainingAmount = props.remainingAmount;
    this.date = props.date;
    this.paymentDetails = props.paymentDetails;
  }

  static reconstitute(props: DebtBalanceProps): DebtBalance {
    return new DebtBalance(props);
  }
}
