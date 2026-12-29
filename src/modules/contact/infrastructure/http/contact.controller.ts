import type ContactAddUseCase from "#contact/application/use-cases/contact-add.use-case.js";
import type { Request, Response, NextFunction } from "express";

import { contactAddToDomainMapper } from "#contact/infrastructure/http/mappers/contact-add-to-domain.mapper.js";
import { contactGenericToResponseMapper } from "#contact/infrastructure/http/dto/contact-generic-response.dto.js";

interface Deps {
  contactAddUseCase: ContactAddUseCase;
}

export default class ContactController {
  private readonly contactAddUseCase: ContactAddUseCase;

  constructor(deps: Deps) {
    this.contactAddUseCase = deps.contactAddUseCase;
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
}
