import type {
  Idempotency,
  IdempotencyNewData,
  IdempotencyCompleteData,
} from "#idempotency/domain/entities/idempotency.entity.js";

export interface IIdempotencyRepository {
  tryCreate(data: IdempotencyNewData): Promise<boolean>;
  findByKey(userId: string, key: string): Promise<Idempotency | null>;
  complete(data: IdempotencyCompleteData): Promise<void>;
  release(userId: string, key: string): Promise<void>;
}
