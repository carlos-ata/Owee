import type { ContactRemoveData } from "#modules/contact/domain/entities/contact.entity.js";

export function contactRemoveToDbMapper(data: ContactRemoveData) {
  return {
    id: data.id,
    endedById: data.endedById,
    status: data.status,
    endedAt: data.endedAt,
    updatedAt: data.updatedAt,
  };
}
