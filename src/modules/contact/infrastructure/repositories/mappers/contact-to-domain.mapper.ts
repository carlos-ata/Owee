import { Contact } from "#modules/contact/domain/entities/contact.entity.js";

import type { PrismaContactRow } from "#modules/contact/infrastructure/repositories/types/contact.types.js";

export function contactToDomainMapper(data: PrismaContactRow): Contact {
  return Contact.reconstitute({
    id: data.id,
    requesterId: data.requesterId,
    addresseeId: data.addresseeId,
    endedById: data.endedById,
    status: data.status,
    createdAt: data.createdAt,
    respondedAt: data.respondedAt,
    endedAt: data.endedAt,
    updatedAt: data.updatedAt,
  });
}
