export type JsonValue =
  string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export interface PrismaIdempotencyRow {
  userId: string;
  key: string;
  requestHash: string;
  status: string;
  responseStatus: number | null;
  responseBody: unknown;
}
