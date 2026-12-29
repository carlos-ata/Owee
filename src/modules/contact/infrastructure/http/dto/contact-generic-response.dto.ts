import type { Contact } from "#contact/domain/entities/contact.entity.js";

export function contactGenericToResponseMapper(data: Contact) {
  return {
    id: data.id,
    createdAt: data.createdAt,
    requesterId: data.requesterId,
    addresseeId: data.addresseeId,
  };
}
