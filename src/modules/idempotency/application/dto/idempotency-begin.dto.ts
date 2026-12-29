export interface IdempotencyBeginDTO {
  userId: string;
  key: string;
  method: string;
  route: string;
  requestHash: string;
  ttlMs: number;
}

export interface IdempotencyReplayDTO {
  responseStatus: number;
  responseBody: unknown;
}
