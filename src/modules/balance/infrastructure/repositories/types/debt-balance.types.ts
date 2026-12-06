export interface DebtBalanceRow {
  id: number;
  description: string;
  amount: string;
  created_at: string;
  paid_amount: string;
  remaining_amount: string;
  debtor_id: string;
  creditor_id: string;
}
