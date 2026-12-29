import type { ContactAcceptData } from "#modules/contact/domain/entities/contact.entity.js";

export function contactAcceptToDbMapper(data: ContactAcceptData) {
  return {
    id: data.id,
    status: data.status,
    updatedAt: data.updatedAt,
    respondedAt: data.respondedAt,
  };
}
