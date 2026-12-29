import { createHash } from "node:crypto";

import type { IdempotencyBeginDTO } from "#idempotency/application/dto/idempotency-begin.dto.js";

interface IdempotencyBeginInput {
  userId: string;
  key: string;
  method: string;
  route: string;
  body: unknown;
  ttlMs: number;
}

export function idempotencyBeginToDomainMapper(
  data: IdempotencyBeginInput,
): IdempotencyBeginDTO {
  const requestHash = createHash("sha256")
    .update(`${data.method} ${data.route} ${JSON.stringify(data.body ?? null)}`)
    .digest("hex");

  return {
    userId: data.userId,
    key: data.key,
    method: data.method,
    route: data.route,
    requestHash,
    ttlMs: data.ttlMs,
  };
}
