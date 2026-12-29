import type { IdempotencyCompleteData } from "#idempotency/domain/entities/idempotency.entity.js";
import type { JsonValue } from "#idempotency/infrastructure/repositories/types/idempotency.types.js";

export function idempotencyCompleteToDbMapper(data: IdempotencyCompleteData) {
  return {
    status: data.status,
    responseStatus: data.responseStatus,
    responseBody: (data.responseBody ?? null) as JsonValue,
    completedAt: data.completedAt,
    expiresAt: data.expiresAt,
  };
}
