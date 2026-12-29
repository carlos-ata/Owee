import type { DbClient } from "#prisma/db-client.js";
import { or, and } from "@prisma/orm-postgres/orm-client";

import type { IContactRepository } from "#contact/domain/repositories/contact.repository.js";

import type {
  ContactAddData,
  ContactCancelData,
  ContactAcceptData,
  ContactRejectData,
  ContactRemoveData,
  ContactGetActiveData,
} from "#modules/contact/domain/entities/contact.entity.js";

import { contactAddToDbMapper } from "#modules/contact/infrastructure/repositories/mappers/contact-add-to-db.mapper.js";
import { contactCancelToDbMapper } from "#modules/contact/infrastructure/repositories/mappers/contact-cancel-to-db.mapper.js";
import { contactAcceptToDbMapper } from "#modules/contact/infrastructure/repositories/mappers/contact-accept-to-db.mapper.js";
import { contactRejectToDbMapper } from "#modules/contact/infrastructure/repositories/mappers/contact-reject-to-db.mapper.js";

import { contactRemoveToDbMapper } from "#modules/contact/infrastructure/repositories/mappers/contact-remove-to-db.mapper.js";

import { contactToDomainMapper } from "#modules/contact/infrastructure/repositories/mappers/contact-to-domain.mapper.js";

import { error } from "#domain/errors/app-error.js";
import {
  Contact,
  ContactStatus,
} from "#modules/contact/domain/entities/contact.entity.js";

interface Deps {
  db: DbClient;
}

export default class PgsqlContactRepository implements IContactRepository {
  private readonly db: DbClient;

  constructor(deps: Deps) {
    this.db = deps.db;
  }

  async findById(id: number): Promise<Contact | null> {
    const contact = await this.db.orm.public.Contact.where((c) =>
      c.id.eq(id),
    ).first();
    return contact ? contactToDomainMapper(contact) : null;
  }

  async getContactActiveByPair(
    data: ContactGetActiveData,
  ): Promise<Contact | null> {
    const contact = await this.db.orm.public.Contact.where((c) =>
      and(
        c.status.in([ContactStatus.ACCEPTED, ContactStatus.PENDING]),
        or(
          and(
            c.requesterId.eq(data.requesterId),
            c.addresseeId.eq(data.addresseeId),
          ),
          and(
            c.requesterId.eq(data.addresseeId),
            c.addresseeId.eq(data.requesterId),
          ),
        ),
      ),
    ).first();
    return contact ? contactToDomainMapper(contact) : null;
  }

  async addContact(data: ContactAddData): Promise<Contact> {
    const contact = await this.db.orm.public.Contact.create(
      contactAddToDbMapper(data),
    );
    return contactToDomainMapper(contact);
  }

  async cancelContact(data: ContactCancelData): Promise<Contact> {
    const contact = await this.db.orm.public.Contact.where({
      id: data.id,
    }).updateFirst(contactCancelToDbMapper(data));
    if (!contact) {
      throw error.notFound("Contacto no encontrado");
    }
    return contactToDomainMapper(contact);
  }

  async acceptContact(data: ContactAcceptData): Promise<Contact> {
    const contact = await this.db.orm.public.Contact.where({
      id: data.id,
    }).updateFirst(contactAcceptToDbMapper(data));
    if (!contact) {
      throw error.notFound("Contacto no encontrado");
    }
    return contactToDomainMapper(contact);
  }

  async rejectContact(data: ContactRejectData): Promise<Contact> {
    const contact = await this.db.orm.public.Contact.where({
      id: data.id,
    }).updateFirst(contactRejectToDbMapper(data));
    if (!contact) {
      throw error.notFound("Contacto no encontrado");
    }
    return contactToDomainMapper(contact);
  }

  async removeContact(data: ContactRemoveData): Promise<Contact> {
    const contact = await this.db.orm.public.Contact.where({
      id: data.id,
    }).updateFirst(contactRemoveToDbMapper(data));
    if (!contact) {
      throw error.notFound("Contacto no encontrado");
    }
    return contactToDomainMapper(contact);
  }
}
