import type { ContactAddSchema } from "#contact/infrastructure/http/schemas/contact-add.schema.js";
import type { ContactAddDto } from "#contact/application/dto/contact-add.dto.js";

export function contactAddToDomainMapper(
  data: ContactAddSchema,
): ContactAddDto {
  return {
    addresseeId: data.contact.addresseeId,
  };
}
