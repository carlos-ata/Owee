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
                  WHEN vdb.creditor_id = ${userId}
                  THEN vdb.amount - COALESCE(vdb.total_paid, 0)
                  ELSE 0
              END
          ), 0) AS receivable_amount,
          COUNT(DISTINCT vdb.debtor_id) FILTER (
              WHERE vdb.creditor_id = ${userId}
                AND vdb.debtor_id IS NOT NULL
          ) AS receivable_count,      
          COALESCE(SUM(
              CASE
                  WHEN vdb.debtor_id = ${userId}
                  THEN vdb.amount - COALESCE(vdb.total_paid, 0)
                  ELSE 0
              END
          ), 0) AS payable_amount,      
          COUNT(DISTINCT vdb.creditor_id) FILTER (
              WHERE vdb.debtor_id = ${userId}
                AND vdb.creditor_id IS NOT NULL
          ) AS payable_count
      FROM public.v_debt_balance vdb
      WHERE
          (vdb.creditor_id = ${userId} OR vdb.debtor_id = ${userId});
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
            WHEN vdb.creditor_id = ${userId}
            THEN vdb.amount - COALESCE(vdb.total_paid, 0)
            ELSE 0
          END
        ), 0) AS receivable_amount,
        COALESCE(SUM(
          CASE
            WHEN vdb.debtor_id = ${userId}
            THEN vdb.amount - COALESCE(vdb.total_paid, 0)
            ELSE 0
          END
        ), 0) AS payable_amount,
        STRING_AGG(DISTINCT vdb.description, ',') AS concepts
      FROM public.v_debt_balance vdb
      LEFT JOIN public.user u 
        ON (vdb.creditor_id = u.id OR vdb.debtor_id = u.id) AND u.id != ${userId}
      WHERE
        (vdb.creditor_id = ${userId} OR vdb.debtor_id = ${userId})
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
    partyId: string | null,
    type: DebtType,
  ): Promise<CounterpartyBalanceDetail> {
    let creditorId: string | null;
    let debtorId: string;

    if (!partyId) {
      debtorId = userId;
      creditorId = "";
    } else if (type === DebtType.PAYABLE) {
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
          vdb.id,
          vdb.description,
          vdb.amount,
          vdb.created_at,
          COALESCE(SUM(vdb.total_paid), 0) AS paid_amount,
          vdb.amount - COALESCE(SUM(vdb.total_paid), 0) AS remaining_amount,
          vdb.creditor_id,
          vdb.debtor_id
      FROM public.v_debt_balance vdb
      WHERE
          vdb.is_confirmed = TRUE
          AND vdb.is_settled = FALSE
          AND COALESCE(vdb.creditor_id, '') = ${creditorId}
          AND vdb.debtor_id = ${debtorId}
      GROUP BY 
        vdb.id,
        vdb.description,
        vdb.amount,
        vdb.created_at,
        vdb.amount,
        vdb.creditor_id,
        vdb.debtor_id;
    `
      .returnsRow({
        id: "pg/int@1",
        description: "pg/text@1",
        amount: "pg/numeric@1",
        created_at: "pg/date-string@1",
        paid_amount: "pg/numeric@1",
        remaining_amount: "pg/numeric@1",
        creditor_id: "pg/text@1",
        debtor_id: "pg/text@1",
      })
      .build();

    const paymentsDetailQuery = this.db.raw.sql`
        SELECT        
            vcp.payment_detail_id,
            vcp.id,
            vcp.debt_id,
            vcp.payment_detail_amount,            
            vdb.creditor_id,
            vdb.debtor_id,
            vdb.created_at
        FROM public.v_debt_balance vdb
        JOIN public.v_confirmed_payment vcp ON vdb.id = vcp.debt_id
        WHERE            
            vdb.creditor_id = ${creditorId} AND
            vdb.debtor_id = ${debtorId} 
      `
      .returnsRow({
        id: "pg/int@1",
        payment_id: "pg/int@1",
        debt_id: "pg/int@1",
        amount: "pg/numeric@1",
        created_at: "pg/date-string@1",
      })
      .build();

    const [debtRows, paymentDetailRows] = await Promise.all([
      this.db.runtime().query(debtsQuery),
      this.db.runtime().query(paymentsDetailQuery),
    ]);

    return counterpartyBalanceDetailToDomainMapper(
      userId,
      debtRows,
      paymentDetailRows,
    );
  }

  async getUnifiedBalanceByPerson(
    userId: string,
    partyId: string,
  ): Promise<CounterpartyBalanceDetail> {
    const debtsQuery = this.db.raw.sql`
      SELECT
          vdb.id,
          vdb.description,
          vdb.amount,
          vdb.created_at,
          COALESCE(SUM(vdb.total_paid), 0) AS paid_amount,
          vdb.amount - COALESCE(SUM(vdb.total_paid), 0) AS remaining_amount,
          vdb.creditor_id,
          vdb.debtor_id
      FROM public.v_debt_balance vdb
      WHERE
          vdb.is_confirmed = TRUE
          AND vdb.is_settled = FALSE            
          AND (
            (vdb.creditor_id = ${userId} AND vdb.debtor_id = ${partyId})
            OR 
            (vdb.creditor_id = ${partyId} AND vdb.debtor_id = ${userId})
          )
      GROUP BY 
        vdb.id,
        vdb.description,
        vdb.amount,
        vdb.created_at,
        vdb.amount,
        vdb.creditor_id,
        vdb.debtor_id;
    `
      .returnsRow({
        id: "pg/int@1",
        description: "pg/text@1",
        amount: "pg/numeric@1",
        created_at: "pg/date-string@1",
        paid_amount: "pg/numeric@1",
        remaining_amount: "pg/numeric@1",
        creditor_id: "pg/text@1",
        debtor_id: "pg/text@1",
      })
      .build();

    const debtRows = await this.db.runtime().query(debtsQuery);

    return counterpartyBalanceDetailToDomainMapper(userId, debtRows, []);
  }
}
