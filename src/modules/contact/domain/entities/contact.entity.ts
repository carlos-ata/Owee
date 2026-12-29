export const ContactStatus = {
  PENDING: "P",
  ACCEPTED: "A",
  REJECTED: "R",
  CANCELLED: "C",
  ENDED: "E",
} as const;

export type ContactStatus = (typeof ContactStatus)[keyof typeof ContactStatus];

export interface ContactProps {
  id: number;
  requesterId: string;
  addresseeId: string;
  endedById: string | null;
  status: ContactStatus;
  createdAt: string;
  respondedAt: string | null;
  endedAt: string | null;
  updatedAt: string;
}

export interface ContactGetActiveData {
  requesterId: string;
  addresseeId: string;
}

export interface ContactAddProps {
  requesterId: string;
  addresseeId: string;
}

export interface ContactAddData {
  requesterId: string;
  addresseeId: string;
  endedById: string | null;
  status: ContactStatus;
  createdAt: string;
  respondedAt: string | null;
  endedAt: string | null;
  updatedAt: string;
}

export interface ContactUpdateProps {
  id: number;
  requesterId: string;
}

export interface ContactCancelData {
  id: number;
  status: ContactStatus;
  updatedAt: string;
  respondedAt: string;
}

export interface ContactAcceptData {
  id: number;
  status: ContactStatus;
  updatedAt: string;
  respondedAt: string;
}

export interface ContactRejectData {
  id: number;
  status: ContactStatus;
  updatedAt: string;
  respondedAt: string;
}

export interface ContactRemoveData {
  id: number;
  endedById: string;
  status: ContactStatus;
  endedAt: string;
  updatedAt: string;
}

export class Contact {
  public readonly id: number;
  public requesterId: string;
  public addresseeId: string;
  public endedById: string | null;
  public status: ContactStatus;
  public createdAt: string;
  public respondedAt: string | null;
  public endedAt: string | null;
  public updatedAt: string;

  private constructor(props: ContactProps) {
    this.id = props.id;
    this.requesterId = props.requesterId;
    this.addresseeId = props.addresseeId;
    this.endedById = props.endedById;
    this.status = props.status;
    this.createdAt = props.createdAt;
    this.respondedAt = props.respondedAt;
    this.endedAt = props.endedAt;
    this.updatedAt = props.updatedAt;
  }

  static reconstitute(props: ContactProps): Contact {
    return new Contact(props);
  }

  static add(props: ContactAddProps): ContactAddData {
    const now = new Date();
    return {
      requesterId: props.requesterId,
      addresseeId: props.addresseeId,
      endedById: null,
      status: ContactStatus.PENDING,
      createdAt: now.toISOString(),
      respondedAt: null,
      endedAt: null,
      updatedAt: now.toISOString(),
    };
  }

  static cancel(props: ContactUpdateProps): ContactCancelData {
    const now = new Date();
    return {
      id: props.id,
      status: ContactStatus.CANCELLED,
      updatedAt: now.toISOString(),
      respondedAt: now.toISOString(),
    };
  }

  static accept(props: ContactUpdateProps): ContactAcceptData {
    const now = new Date();
    return {
      id: props.id,
      status: ContactStatus.ACCEPTED,
      updatedAt: now.toISOString(),
      respondedAt: now.toISOString(),
    };
  }

  static reject(props: ContactUpdateProps): ContactRejectData {
    const now = new Date();
    return {
      id: props.id,
      status: ContactStatus.REJECTED,
      updatedAt: now.toISOString(),
      respondedAt: now.toISOString(),
    };
  }

  static remove(props: ContactUpdateProps): ContactRemoveData {
    const now = new Date();
    return {
      id: props.id,
      endedById: props.requesterId,
      status: ContactStatus.ENDED,
      endedAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
  }
}
