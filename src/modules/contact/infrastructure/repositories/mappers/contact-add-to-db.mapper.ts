import type { ContactAddData } from "#modules/contact/domain/entities/contact.entity.js";

export function contactAddToDbMapper(data: ContactAddData) {
  return {
    requesterId: data.requesterId,
    addresseeId: data.addresseeId,
    endedById: data.endedById,
    status: data.status,
    createdAt: data.createdAt,
    respondedAt: data.respondedAt,
    endedAt: data.endedAt,
    updatedAt: data.updatedAt,
  };
}
