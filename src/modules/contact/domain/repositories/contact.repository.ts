import { Contact } from "#contact/domain/entities/contact.entity.js";
import type {
  ContactAddData,
  ContactCancelData,
  ContactAcceptData,
  ContactRejectData,
  ContactRemoveData,
  ContactGetActiveData,
} from "#contact/domain/entities/contact.entity.js";

export interface IContactRepository {
  addContact(data: ContactAddData): Promise<Contact>;
  cancelContact(data: ContactCancelData): Promise<Contact>;
  rejectContact(data: ContactRejectData): Promise<Contact>;
  acceptContact(data: ContactAcceptData): Promise<Contact>;
  removeContact(data: ContactRemoveData): Promise<Contact>;
  getContactActiveByPair(data: ContactGetActiveData): Promise<Contact | null>;
  findById(id: number): Promise<Contact | null>;
  //   getContacts(userId: string, contactId: string): Promise<Contact[]>;
}
