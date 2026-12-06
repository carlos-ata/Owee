export interface PaymentProps {
  id: number;
  amount: string;
  isConfirmed: boolean | null;
  creatorId: string;
  debtorId: string;
  creditorId: string | null;
  status: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

export type PaymentStatus = "C" | "D";

export class Payment {
  public readonly id: number;
  public amount: string;
  public isConfirmed: boolean | null;
  public creatorId: string;
  public debtorId: string;
  public creditorId: string | null;
  public status: PaymentStatus;
  public createdAt: string;
  public updatedAt: string;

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
  }

  static reconstitute(props: PaymentProps): Payment {
    return new Payment(props);
  }
}
