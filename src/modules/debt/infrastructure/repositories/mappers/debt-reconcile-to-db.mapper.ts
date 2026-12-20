import type { DebtReconcileData } from "#debt/domain/entities/debt.entity.js";

export function debtReconcileToDbMapper(data: DebtReconcileData) {
  return {
    reconciledIntoId: data.reconciledIntoId,
    updatedAt: data.updatedAt,
    isSettled: data.isSettled,
  };
}
