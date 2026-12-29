import type { ContactRejectData } from "#modules/contact/domain/entities/contact.entity.js";

export function contactRejectToDbMapper(data: ContactRejectData) {
  return {
    id: data.id,
    status: data.status,
    updatedAt: data.updatedAt,
    respondedAt: data.respondedAt,
  };
}
