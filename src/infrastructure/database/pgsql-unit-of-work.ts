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

  run<T>(work: (repos: TransactionalRepositories) => Promise<T>): Promise<T> {
    return this.db.transaction((tx) => {
      const client: DbClient = {
        orm: tx.orm,
        raw: this.db.raw,
        runtime: () => tx,
      };

      return work({
        authRepository: new PgSqlAuthRepository({ db: client, auth: this.auth }),
        debtRepository: new PgSqlDebtRepository({ db: client }),
        balanceRepository: new PgSqlBalanceRepository({ db: client }),
        paymentRepository: new PgSqlPaymentRepository({ db: client }),
      });
    });
  }
}
