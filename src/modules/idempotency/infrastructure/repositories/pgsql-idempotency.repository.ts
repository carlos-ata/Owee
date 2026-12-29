import type { DbClient } from "#prisma/db-client.js";
import type { IIdempotencyRepository } from "#idempotency/domain/repositories/idempotency.repository.js";

import type {
  Idempotency,
  IdempotencyNewData,
  IdempotencyCompleteData,
} from "#idempotency/domain/entities/idempotency.entity.js";

import { idempotencyCompleteToDbMapper } from "#idempotency/infrastructure/repositories/mappers/idempotency-complete-to-db.mapper.js";
import { idempotencyToDomainMapper } from "#idempotency/infrastructure/repositories/mappers/idempotency-to-domain.mapper.js";

interface Deps {
  db: DbClient;
}

export default class PgSqlIdempotencyRepository implements IIdempotencyRepository {
  private readonly db: DbClient;

  constructor(deps: Deps) {
    this.db = deps.db;
  }

  async tryCreate(data: IdempotencyNewData): Promise<boolean> {
    const query = this.db.raw.sql`
      INSERT INTO public.idempotency AS i
        (user_id, key, method, route, request_hash, status, expires_at)
      VALUES (
        ${data.userId},
        ${data.key},
        ${data.method},
        ${data.route},
        ${data.requestHash},
        ${data.status},
        ${data.expiresAt}
      )
      ON CONFLICT (user_id, key) DO UPDATE SET
        method = EXCLUDED.method,
        route = EXCLUDED.route,
        request_hash = EXCLUDED.request_hash,
        status = EXCLUDED.status,
        response_status = NULL,
        response_body = NULL,
        created_at = now(),
        completed_at = NULL,
        expires_at = EXCLUDED.expires_at
      WHERE i.expires_at <= now()
      RETURNING i.id
    `
      .returnsRow({ id: "pg/int@1" })
      .build();

    const rows = await this.db.runtime().query(query);
    return rows.length > 0;
  }

  async findByKey(userId: string, key: string): Promise<Idempotency | null> {
    const row = await this.db.orm.public.Idempotency.where({
      userId,
      key,
    }).first();
    return row ? idempotencyToDomainMapper(row) : null;
  }

  async complete(data: IdempotencyCompleteData): Promise<void> {
    await this.db.orm.public.Idempotency.where({
      userId: data.userId,
      key: data.key,
    }).updateFirst(idempotencyCompleteToDbMapper(data));
  }

  async release(userId: string, key: string): Promise<void> {
    await this.db.orm.public.Idempotency.where({ userId, key }).deleteAll();
  }
}
