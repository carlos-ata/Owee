import type {
  Debt,
  DebtNewData,
  DebtCancelData,
  DebtIdentityProps,
  DebtReconcileData,
} from "#debt/domain/entities/debt.entity.js";

export interface IDebtRepository {
  create(debt: DebtNewData): Promise<Debt>;
  findById(id: number): Promise<Debt>;
  cancel(debt: DebtCancelData): Promise<void>;
  confirm(debt: DebtIdentityProps): Promise<Debt>;
  reconcile(debt: DebtReconcileData): Promise<void>;
}
