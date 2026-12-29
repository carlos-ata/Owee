import type { ContactCancelData } from "#modules/contact/domain/entities/contact.entity.js";

export function contactCancelToDbMapper(data: ContactCancelData) {
  return {
    id: data.id,
    status: data.status,
    updatedAt: data.updatedAt,
    respondedAt: data.respondedAt,
  };
}
