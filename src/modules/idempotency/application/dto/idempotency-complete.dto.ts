export interface IdempotencyCompleteDTO {
  userId: string;
  key: string;
  responseStatus: number;
  responseBody: unknown;
  ttlMs: number;
}
