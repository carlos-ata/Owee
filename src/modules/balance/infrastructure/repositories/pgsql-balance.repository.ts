import type { db as DbInstance } from "#prisma/db.js";
import type { IBalanceRepository } from "#balance/domain/repositories/balance.repository.js";

import { error } from "#domain/errors/app-error.js";

import { DebtType } from "#debt/domain/entities/debt.entity.js";
import type { Balance } from "#balance/domain/entities/balance.entity.js";
import type { CounterpartyBalance } from "#balance/domain/entities/counterparty-balance.entity.js";
import type { CounterpartyBalanceDetail } from "#balance/domain/entities/counterparty-balance-detail.entity.js";

import { balanceToDomainMapper } from "#balance/infrastructure/repositories/mappers/balance-to-domain.mapper.js";
import { counterpartyBalanceToDomainMapper } from "#balance/infrastructure/repositories/mappers/counterparty-balance-to-domain.mapper.js";
import { counterpartyBalanceDetailToDomainMapper } from "#balance/infrastructure/repositories/mappers/counterparty-balance-detail-to-domain.mapper.js";

interface Deps {
  db: typeof DbInstance;
}

export default class PgSqlBalanceRepository implements IBalanceRepository {
  private readonly db: typeof DbInstance;

  constructor(deps: Deps) {
    this.db = deps.db;
  }

  async getBalance(userId: string): Promise<Balance> {
    const query = this.db.raw.sql`
      SELECT
          COALESCE(SUM(
              CASE
                  WHEN d.creditor_id = ${userId}
                  THEN d.amount - COALESCE(pd.total_paid, 0)
                  ELSE 0
              END
          ), 0) AS receivable_amount,
      
          COUNT(DISTINCT d.debtor_id) FILTER (
              WHERE d.creditor_id = ${userId}
                AND d.debtor_id IS NOT NULL
          ) AS receivable_count,
      
          COALESCE(SUM(
              CASE
                  WHEN d.debtor_id = ${userId}
                  THEN d.amount - COALESCE(pd.total_paid, 0)
                  ELSE 0
              END
          ), 0) AS payable_amount,
      
          COUNT(DISTINCT d.creditor_id) FILTER (
              WHERE d.debtor_id = ${userId}
                AND d.creditor_id IS NOT NULL
          ) AS payable_count
      
      FROM public.debt d
      LEFT JOIN (
          SELECT
              debt_id,
              SUM(amount) AS total_paid
          FROM public.payment_detail
          GROUP BY debt_id
      ) pd ON pd.debt_id = d.id
      
      WHERE
          (d.creditor_id = ${userId} OR d.debtor_id = ${userId})
          AND d.is_settled = false;
    `
      .returnsRow({
        receivable_amount: "pg/numeric@1",
        payable_amount: "pg/numeric@1",
        receivable_count: "pg/int@1",
        payable_count: "pg/int@1",
      })
      .build();

    const [rows] = await this.db.runtime().query(query);

    return balanceToDomainMapper(rows);
  }

  async getBalanceByPerson(userId: string): Promise<CounterpartyBalance[]> {
    const query = this.db.raw.sql`
      SELECT
        u.id AS person_id,
        CASE WHEN u.id IS NOT NULL THEN
          CONCAT(u.name,' ',u."lastNames")
        ELSE 
          'Otros Conceptos'
        END AS person_name,
        COALESCE(SUM(
          CASE
            WHEN d.creditor_id = ${userId}
            THEN d.amount - COALESCE(pd.total_paid, 0)
            ELSE 0
          END
        ), 0) AS receivable_amount,
        COALESCE(SUM(
          CASE
            WHEN d.debtor_id = ${userId}
            THEN d.amount - COALESCE(pd.total_paid, 0)
            ELSE 0
          END
        ), 0) AS payable_amount,
        STRING_AGG(DISTINCT d.description, ',') AS concepts
      FROM public.debt d
      LEFT JOIN public.user u 
        ON (d.creditor_id = u.id OR d.debtor_id = u.id) AND u.id != ${userId}
      LEFT JOIN (
        SELECT
          debt_id,
          SUM(amount) AS total_paid
        FROM public.payment_detail
        GROUP BY debt_id
      ) pd ON pd.debt_id = d.id
      WHERE
        (d.creditor_id = ${userId} OR d.debtor_id = ${userId})
        AND d.is_settled = false
      GROUP BY u.id
    `
      .returnsRow({
        person_id: "pg/text@1",
        person_name: "pg/text@1",
        receivable_amount: "pg/numeric@1",
        payable_amount: "pg/numeric@1",
        concepts: "pg/text@1",
      })
      .build();

    const rows = await this.db.runtime().query(query);

    return counterpartyBalanceToDomainMapper(rows);
  }

  async getBalanceDetailByPerson(
    userId: string,
    partyId: string,
    type: DebtType,
  ): Promise<CounterpartyBalanceDetail> {
    let creditorId: string;
    let debtorId: string;

    if (type === DebtType.PAYABLE) {
      creditorId = partyId;
      debtorId = userId;
    } else if (type === DebtType.RECEIVABLE) {
      creditorId = userId;
      debtorId = partyId;
    } else {
      throw error.badRequest("Tipo de deuda invalido");
    }

    const debtsQuery = this.db.raw.sql`
    SELECT
        d.id,
        d.description,
        d.amount,
        d.created_at,
        COALESCE(SUM(pd.amount), 0) AS paid_amount,
        d.amount - COALESCE(SUM(pd.amount), 0) AS remaining_amount
    FROM public.debt d
    LEFT JOIN (
        public.payment_detail pd
        JOIN public.payment p
            ON p.id = pd.payment_id AND p.is_confirmed = true
    ) ON pd.debt_id = d.id
    WHERE d.is_confirmed = true
      AND d.is_settled = false
      AND d.creditor_id = ${creditorId}
      AND d.debtor_id = ${debtorId}
    GROUP BY d.id
  `
      .returnsRow({
        id: "pg/int@1",
        description: "pg/text@1",
        amount: "pg/numeric@1",
        created_at: "pg/date-string@1",
        paid_amount: "pg/numeric@1",
        remaining_amount: "pg/numeric@1",
      })
      .build();

    const paymentsQuery = this.db.raw.sql`
    SELECT pd.id, pd.payment_id, pd.debt_id, pd.amount, p.created_at
    FROM public.payment_detail pd
    JOIN public.payment p ON p.id = pd.payment_id
    JOIN public.debt d ON d.id = pd.debt_id
    WHERE p.is_confirmed = true
      AND d.is_confirmed = true
      AND d.is_settled = false
      AND d.creditor_id = ${creditorId}
      AND d.debtor_id = ${debtorId}
  `
      .returnsRow({
        id: "pg/int@1",
        payment_id: "pg/int@1",
        debt_id: "pg/int@1",
        amount: "pg/numeric@1",
        created_at: "pg/date-string@1",
      })
      .build();

    const [debtRows, paymentRows] = await Promise.all([
      this.db.runtime().query(debtsQuery),
      this.db.runtime().query(paymentsQuery),
    ]);

    return counterpartyBalanceDetailToDomainMapper(debtRows, paymentRows);
  }
}
