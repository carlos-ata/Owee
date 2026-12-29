import type { IdempotencyCompleteDTO } from "#idempotency/application/dto/idempotency-complete.dto.js";

interface IdempotencyCompleteInput {
  userId: string;
  key: string;
  statusCode: number;
  body: unknown;
  ttlMs: number;
}

export function idempotencyCompleteToDomainMapper(
  data: IdempotencyCompleteInput,
): IdempotencyCompleteDTO {
  return {
    userId: data.userId,
    key: data.key,
    responseStatus: data.statusCode,
    responseBody: data.body,
    ttlMs: data.ttlMs,
  };
}
