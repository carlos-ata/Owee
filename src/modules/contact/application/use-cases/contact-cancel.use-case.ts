import type { IUnitOfWork } from "#domain/shared/unit-of-work.js";
import { error } from "#domain/errors/app-error.js";

import type { User } from "#auth/domain/entities/user.entity.js";
import {
  Contact,
  ContactStatus,
} from "#contact/domain/entities/contact.entity.js";

import type { ContactUpdateDto } from "#contact/application/dto/contact-update.dto.js";

interface Deps {
  unitOfWork: IUnitOfWork;
}

export default class ContactCancelUseCase {
  private readonly unitOfWork: IUnitOfWork;

  constructor(deps: Deps) {
    this.unitOfWork = deps.unitOfWork;
  }

  async execute(user: User, contact: ContactUpdateDto): Promise<Contact> {
    return this.unitOfWork.run(async ({ contactRepository }) => {
      const actualContact = await contactRepository.findById(contact.id);

      if (!actualContact) {
        throw error.badRequest(
          "No existe una solicitud de contacto activa para cancelar",
        );
      }

      if (actualContact.status !== ContactStatus.PENDING) {
        throw error.badRequest(
          "La solicitud de contacto ya ha sido respondida o cancelada",
        );
      }

      if (actualContact.requesterId !== user.id) {
        throw error.forbidden(
          "No tienes permiso para cancelar esta solicitud de contacto",
        );
      }

      const canceledContact = Contact.cancel({
        id: actualContact.id,
        requesterId: user.id,
      });

      return contactRepository.cancelContact(canceledContact);
    });
  }
}
