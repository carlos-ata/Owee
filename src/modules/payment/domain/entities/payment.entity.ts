import type {
  PaymentDetail,
  PaymentDetailCreateProps,
} from "#payment/domain/entities/payment-detail.entity.js";

import { DebtType } from "#debt/domain/entities/debt.entity.js";
import type { DebtStatus } from "#debt/domain/entities/debt.entity.js";

import { toCents, fromCents } from "#domain/shared/functions/money.js";

export interface PaymentProps {
  id: number;
  amount: string;
  isConfirmed: boolean | null;
  creatorId: string;
  debtorId: string;
  creditorId: string | null;
  status: DebtStatus;
  createdAt: string;
  updatedAt: string;
  details?: PaymentDetail[];
}

export interface PaymentCreateProps {
  creatorId: string;
  debtorId: string;
  creditorId: string | null;
  details: PaymentDetailCreateProps[];
}

export interface PaymentNewData {
  amount: string;
  creatorId: string;
  debtorId: string;
  creditorId: string | null;
  createdAt: string;
  isConfirmed: boolean;
  status: DebtStatus;
  details: PaymentDetailCreateProps[];
}

export class Payment {
  public readonly id: number;
  public amount: string;
  public isConfirmed: boolean | null;
  public creatorId: string;
  public debtorId: string;
  public creditorId: string | null;
  public status: DebtStatus;
  public createdAt: string;
  public updatedAt: string;
  public details?: PaymentDetail[];

  private constructor(props: PaymentProps) {
    this.id = props.id;
    this.amount = props.amount;
    this.isConfirmed = props.isConfirmed;
    this.creatorId = props.creatorId;
    this.debtorId = props.debtorId;
    this.creditorId = props.creditorId;
    this.status = props.status;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
    this.details = props.details ?? [];
  }

  static reconstitute(props: PaymentProps): Payment {
    return new Payment(props);
  }

  static create(data: PaymentCreateProps): PaymentNewData {
    const now = new Date();

    if (!data.details || data.details.length === 0) {
      throw new Error("Payment must have at least one detail");
    }

    const amount = data.details.reduce((sum, concept) => {
      const cents = toCents(concept.amount);
      return concept.type === DebtType.PAYABLE ? sum + cents : sum - cents;
    }, 0);

    return {
      amount: fromCents(amount),
      creatorId: data.creatorId,
      debtorId: data.debtorId,
      creditorId: data.creditorId,
      createdAt: now.toISOString(),
      isConfirmed: data.creditorId === null,
      status: "A",
      details: data.details,
    };
  }
}
