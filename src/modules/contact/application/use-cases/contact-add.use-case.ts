import type { IUnitOfWork } from "#domain/shared/unit-of-work.js";
import { error } from "#domain/errors/app-error.js";

import type { User } from "#auth/domain/entities/user.entity.js";
import { Contact } from "#contact/domain/entities/contact.entity.js";

import type { ContactAddDto } from "#contact/application/dto/contact-add.dto.js";

interface Deps {
  unitOfWork: IUnitOfWork;
}

export default class ContactAddUseCase {
  private readonly unitOfWork: IUnitOfWork;

  constructor(deps: Deps) {
    this.unitOfWork = deps.unitOfWork;
  }

  async execute(user: User, contact: ContactAddDto): Promise<Contact> {
    if (user.id === contact.addresseeId) {
      throw error.badRequest("No puedes agregarte a ti mismo como contacto");
    }

    return this.unitOfWork.run(async (repos) => {
      const addressee = await repos.authRepository.findById(
        contact.addresseeId,
      );

      if (!addressee) {
        throw error.notFound("El usuario que intentas agregar no existe");
      }

      const actualContact =
        await repos.contactRepository.getContactActiveByPair({
          requesterId: user.id,
          addresseeId: contact.addresseeId,
        });

      if (actualContact) {
        throw error.badRequest("Ya se ha enviado una solicitud de contacto");
      }

      const newContact = Contact.add({
        requesterId: user.id,
        addresseeId: contact.addresseeId,
      });

      return repos.contactRepository.addContact(newContact);
    });
  }
}
