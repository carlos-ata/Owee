import type { DebtStatus } from "#debt/domain/entities/debt.entity.js";

export interface PaymentDetailRow {
  id: number;
  payment_id: number;
  debt_id: number;
  amount: string;
  created_at: string;
}

export interface PrismaPaymentRow {
  id: number;
  amount: string;
  isConfirmed: boolean | null;
  creatorId: string;
  debtorId: string;
  creditorId: string | null;
  status: DebtStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PrismaPaymentDetailRow {
  id: number;
  paymentId: number;
  debtId: number;
  amount: string;
}
