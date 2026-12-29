import type { ContactStatus } from "#modules/contact/domain/entities/contact.entity.js";

export interface PrismaContactRow {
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
