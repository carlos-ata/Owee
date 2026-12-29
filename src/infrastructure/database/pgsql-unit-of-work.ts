import { IsolationLevel } from "@prisma/orm-postgres/runtime";

import { error } from "#domain/errors/app-error.js";

import type { db as DbInstance } from "#prisma/db.js";
import type { DbClient } from "#prisma/db-client.js";
import type { auth as AuthInstance } from "#infrastructure/auth/auth.js";
import type {
  IUnitOfWork,
  TransactionalRepositories,
} from "#domain/shared/unit-of-work.js";

import PgSqlAuthRepository from "#auth/infrastructure/repositories/pgsql-auth.repository.js";
import PgSqlDebtRepository from "#debt/infrastructure/repositories/pgsql-debt.repository.js";
import PgSqlBalanceRepository from "#balance/infrastructure/repositories/pgsql-balance.repository.js";
import PgSqlPaymentRepository from "#payment/infrastructure/repositories/pgsql-payment.repository.js";
import PgSqlContactRepository from "#contact/infrastructure/repositories/pgsql-contact.repository.js";

const MAX_ATTEMPTS = 3;

const RETRYABLE_SQL_STATES = ["40001", "40P01"];

function isRetryable(err: unknown): boolean {
  const sqlState = (err as { sqlState?: string } | null)?.sqlState;
  return sqlState !== undefined && RETRYABLE_SQL_STATES.includes(sqlState);
}

interface Deps {
  db: typeof DbInstance;
  auth: typeof AuthInstance;
}

export default class PgSqlUnitOfWork implements IUnitOfWork {
  private readonly db: typeof DbInstance;
  private readonly auth: typeof AuthInstance;

  constructor(deps: Deps) {
    this.db = deps.db;
    this.auth = deps.auth;
  }

  async run<T>(
    work: (repos: TransactionalRepositories) => Promise<T>,
  ): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      try {
        return await this.db.transaction(
          (tx) => {
            const client: DbClient = {
              orm: tx.orm,
              raw: this.db.raw,
              runtime: () => tx,
            };

            return work({
              authRepository: new PgSqlAuthRepository({
                db: client,
                auth: this.auth,
              }),
              debtRepository: new PgSqlDebtRepository({ db: client }),
              balanceRepository: new PgSqlBalanceRepository({ db: client }),
              paymentRepository: new PgSqlPaymentRepository({ db: client }),
              contactRepository: new PgSqlContactRepository({ db: client }),
            });
          },
          { isolationLevel: IsolationLevel.Serializable },
        );
      } catch (err) {
        if (!isRetryable(err)) throw err;

        if (attempt === MAX_ATTEMPTS) {
          throw error.conflict(
            "La operación chocó con otra, inténtalo de nuevo",
          );
        }
      }
    }
  }
}
