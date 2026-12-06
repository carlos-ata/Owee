import { error } from "#domain/errors/app-error.js";
import { DebtType } from "#debt/domain/entities/debt.entity.js";

export function resolveDebtType(
  userId: string,
  debtorId: string,
  creditorId: string,
): DebtType {
  if (userId === debtorId) return DebtType.PAYABLE;
  if (userId === creditorId) return DebtType.RECEIVABLE;
  throw error.badRequest("Usuario no es ni deudor ni acreedor");
}
