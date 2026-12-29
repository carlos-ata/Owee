import type { ContactIdentitySchema } from "#contact/infrastructure/http/schemas/contact-identity.schema.js";
import type { ContactUpdateDto } from "#contact/application/dto/contact-update.dto.js";

export function contactIdentityToDomainMapper(
  data: ContactIdentitySchema,
): ContactUpdateDto {
  return {
    id: data.id,
  };
}
