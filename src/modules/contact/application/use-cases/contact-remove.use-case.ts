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

export default class ContactRemoveUseCase {
  private readonly unitOfWork: IUnitOfWork;

  constructor(deps: Deps) {
    this.unitOfWork = deps.unitOfWork;
  }

  async execute(user: User, contact: ContactUpdateDto): Promise<Contact> {
    return this.unitOfWork.run(async ({ contactRepository }) => {
      const actualContact = await contactRepository.findById(contact.id);

      if (!actualContact) {
        throw error.badRequest("No existe un contacto para eliminar");
      }

      if (actualContact.status !== ContactStatus.ACCEPTED) {
        throw error.badRequest("Solo se puede eliminar un contacto aceptado");
      }

      if (
        actualContact.requesterId !== user.id &&
        actualContact.addresseeId !== user.id
      ) {
        throw error.forbidden("No tienes permiso para eliminar este contacto");
      }

      const removedContact = Contact.remove({
        id: actualContact.id,
        requesterId: user.id,
      });

      return contactRepository.removeContact(removedContact);
    });
  }
}
