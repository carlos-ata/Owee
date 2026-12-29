import type ContactAddUseCase from "#contact/application/use-cases/contact-add.use-case.js";
import type ContactCancelUseCase from "#contact/application/use-cases/contact-cancel.use-case.js";
import type ContactAcceptUseCase from "#contact/application/use-cases/contact-accept.use-case.js";
import type ContactRejectUseCase from "#contact/application/use-cases/contact-reject.use-case.js";
import type ContactRemoveUseCase from "#contact/application/use-cases/contact-remove.use-case.js";
import type { Request, Response, NextFunction } from "express";

import { contactAddToDomainMapper } from "#contact/infrastructure/http/mappers/contact-add-to-domain.mapper.js";
import { contactIdentityToDomainMapper } from "#contact/infrastructure/http/mappers/contact-identity-to-domain.mapper.js";
import { contactIdentitySchema } from "#contact/infrastructure/http/schemas/contact-identity.schema.js";
import { contactGenericToResponseMapper } from "#contact/infrastructure/http/dto/contact-generic-response.dto.js";

interface Deps {
  contactAddUseCase: ContactAddUseCase;
  contactCancelUseCase: ContactCancelUseCase;
  contactRejectUseCase: ContactRejectUseCase;
  contactAcceptUseCase: ContactAcceptUseCase;
  contactRemoveUseCase: ContactRemoveUseCase;
}

export default class ContactController {
  private readonly contactAddUseCase: ContactAddUseCase;
  private readonly contactCancelUseCase: ContactCancelUseCase;
  private readonly contactRejectUseCase: ContactRejectUseCase;
  private readonly contactAcceptUseCase: ContactAcceptUseCase;
  private readonly contactRemoveUseCase: ContactRemoveUseCase;

  constructor(deps: Deps) {
    this.contactAddUseCase = deps.contactAddUseCase;
    this.contactCancelUseCase = deps.contactCancelUseCase;
    this.contactRejectUseCase = deps.contactRejectUseCase;
    this.contactAcceptUseCase = deps.contactAcceptUseCase;
    this.contactRemoveUseCase = deps.contactRemoveUseCase;
  }

  addContact = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const contact = await this.contactAddUseCase.execute(
        res.locals.user,
        contactAddToDomainMapper(req.body),
      );
      res.success(contactGenericToResponseMapper(contact), 201);
    } catch (err) {
      next(err);
    }
  };

  cancelContact = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const params = contactIdentitySchema.parse(req.params);
      const contact = await this.contactCancelUseCase.execute(
        res.locals.user,
        contactIdentityToDomainMapper(params),
      );
      res.success(contactGenericToResponseMapper(contact), 200);
    } catch (err) {
      next(err);
    }
  };

  rejectContact = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const params = contactIdentitySchema.parse(req.params);
      const contact = await this.contactRejectUseCase.execute(
        res.locals.user,
        contactIdentityToDomainMapper(params),
      );
      res.success(contactGenericToResponseMapper(contact), 200);
    } catch (err) {
      next(err);
    }
  };

  acceptContact = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const params = contactIdentitySchema.parse(req.params);
      const contact = await this.contactAcceptUseCase.execute(
        res.locals.user,
        contactIdentityToDomainMapper(params),
      );
      res.success(contactGenericToResponseMapper(contact), 200);
    } catch (err) {
      next(err);
    }
  };

  removeContact = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const params = contactIdentitySchema.parse(req.params);
      const contact = await this.contactRemoveUseCase.execute(
        res.locals.user,
        contactIdentityToDomainMapper(params),
      );
      res.success(contactGenericToResponseMapper(contact), 200);
    } catch (err) {
      next(err);
    }
  };
}
