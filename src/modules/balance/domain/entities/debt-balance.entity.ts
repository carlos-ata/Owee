import { PaymentDetail } from "#payment/domain/entities/payment-detail.entity.js";
import type { DebtType } from "#debt/domain/entities/debt.entity.js";

export interface DebtBalanceProps {
  id: number;
  type: DebtType;
  description: string;
  amount: string;
  paidAmount: string;
  remainingAmount: string;
  date: string;
  paymentDetails: PaymentDetail[];
}

export class DebtBalance {
  id: number;
  type: DebtType;
  description: string;
  amount: string;
  paidAmount: string;
  remainingAmount: string;
  date: string;
  paymentDetails: PaymentDetail[];

  constructor(props: DebtBalanceProps) {
    this.id = props.id;
    this.type = props.type;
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
