import type { DbClient } from "#prisma/db-client.js";
import type { IDebtRepository } from "#debt/domain/repositories/debt.repository.js";

import { error } from "#domain/errors/app-error.js";

import type {
  Debt,
  DebtNewData,
  DebtSettleData,
  DebtConfirmData,
  DebtCancelData,
  DebtReconcileData,
} from "#debt/domain/entities/debt.entity.js";

import { debtCreateToDbMapper } from "#debt/infrastructure/repositories/mappers/debt-create-to-db.mapper.js";
import { debtSettleToDbMapper } from "#debt/infrastructure/repositories/mappers/debt-settle-to-db.mapper.js";
import { debtConfirmToDbMapper } from "#debt/infrastructure/repositories/mappers/debt-confirm-to-db.mapper.js";
import { debtCancelToDbMapper } from "#debt/infrastructure/repositories/mappers/debt-cancel-to-db.mapper.js";

import { debtReconcileToDbMapper } from "#debt/infrastructure/repositories/mappers/debt-reconcile-to-db.mapper.js";

import { debtToDomainMapper } from "#debt/infrastructure/repositories/mappers/debt-to-domain.mapper.js";

interface Deps {
  db: DbClient;
}

export default class PgSqlDebtRepository implements IDebtRepository {
  private readonly db: DbClient;

  constructor(deps: Deps) {
    this.db = deps.db;
  }

  async create(data: DebtNewData): Promise<Debt> {
    const debt = await this.db.orm.public.Debt.create(
      debtCreateToDbMapper(data),
    );
    return debtToDomainMapper(debt);
  }

  async findById(id: number): Promise<Debt> {
    const debt = await this.db.orm.public.Debt.where({ id }).first();
    if (!debt) {
      throw error.notFound("Deuda no encontrada");
    }
    return debtToDomainMapper(debt);
  }

  async cancel(data: DebtCancelData): Promise<void> {
    const debt = await this.db.orm.public.Debt.where({
      id: data.id,
    }).updateFirst(debtCancelToDbMapper(data));
    if (!debt) {
      throw error.notFound("Deuda no encontrada");
    }
  }

  async confirm(data: DebtConfirmData): Promise<Debt> {
    const debt = await this.db.orm.public.Debt.where({
      id: data.id,
    }).updateFirst(debtConfirmToDbMapper(data));
    if (!debt) {
      throw error.notFound("Deuda no encontrada");
    }
    return debtToDomainMapper(debt);
  }

  async reconcile(data: DebtReconcileData): Promise<void> {
    if (data.ids.length === 0) return;
    await this.db.orm.public.Debt.where((d) => d.id.in(data.ids)).updateAll(
      debtReconcileToDbMapper(data),
    );
  }
}
