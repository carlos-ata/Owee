import type { PrismaIdempotencyRow } from "#idempotency/infrastructure/repositories/types/idempotency.types.js";
import {
  Idempotency,
  IdempotencyStatus,
} from "#idempotency/domain/entities/idempotency.entity.js";

export function idempotencyToDomainMapper(
  data: PrismaIdempotencyRow,
): Idempotency {
  return Idempotency.reconstitute({
    userId: data.userId,
    key: data.key,
    requestHash: data.requestHash,
    status:
      data.status === IdempotencyStatus.COMPLETED
        ? IdempotencyStatus.COMPLETED
        : IdempotencyStatus.PROCESSING,
    responseStatus: data.responseStatus,
    responseBody: data.responseBody,
  });
}
