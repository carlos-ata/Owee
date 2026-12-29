export const IdempotencyStatus = {
  PROCESSING: "P",
  COMPLETED: "C",
} as const;

export type IdempotencyStatus =
  (typeof IdempotencyStatus)[keyof typeof IdempotencyStatus];

export interface IdempotencyProps {
  userId: string;
  key: string;
  requestHash: string;
  status: IdempotencyStatus;
  responseStatus: number | null;
  responseBody: unknown;
}

export interface IdempotencyCreateProps {
  userId: string;
  key: string;
  method: string;
  route: string;
  requestHash: string;
  ttlMs: number;
}

export interface IdempotencyNewData {
  userId: string;
  key: string;
  method: string;
  route: string;
  requestHash: string;
  status: IdempotencyStatus;
  expiresAt: string;
}

export interface IdempotencyCompleteProps {
  userId: string;
  key: string;
  responseStatus: number;
  responseBody: unknown;
  ttlMs: number;
}

export interface IdempotencyCompleteData {
  userId: string;
  key: string;
  status: IdempotencyStatus;
  responseStatus: number;
  responseBody: unknown;
  completedAt: string;
  expiresAt: string;
}

export class Idempotency {
  public readonly userId: string;
  public readonly key: string;
  public readonly requestHash: string;
  public readonly status: IdempotencyStatus;
  public readonly responseStatus: number | null;
  public readonly responseBody: unknown;

  private constructor(props: IdempotencyProps) {
    this.userId = props.userId;
    this.key = props.key;
    this.requestHash = props.requestHash;
    this.status = props.status;
    this.responseStatus = props.responseStatus;
    this.responseBody = props.responseBody;
  }

  static create(props: IdempotencyCreateProps): IdempotencyNewData {
    const now = Date.now();
    return {
      userId: props.userId,
      key: props.key,
      method: props.method,
      route: props.route,
      requestHash: props.requestHash,
      status: IdempotencyStatus.PROCESSING,
      expiresAt: new Date(now + props.ttlMs).toISOString(),
    };
  }

  static reconstitute(props: IdempotencyProps): Idempotency {
    return new Idempotency(props);
  }

  static complete(props: IdempotencyCompleteProps): IdempotencyCompleteData {
    const now = Date.now();
    return {
      userId: props.userId,
      key: props.key,
      status: IdempotencyStatus.COMPLETED,
      responseStatus: props.responseStatus,
      responseBody: props.responseBody,
      completedAt: new Date(now).toISOString(),
      expiresAt: new Date(now + props.ttlMs).toISOString(),
    };
  }
}
