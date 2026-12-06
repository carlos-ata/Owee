import type PaymentsSummaryGetUseCase from "#modules/payment/application/use-cases/payments-summary-get.use-case.js";
import type { Request, Response, NextFunction } from "express";

import { paymentSummaryGetToDomainMapper } from "#payment/infrastructure/http/mappers/payment-summary-get-to-domain.mapper.js";
import type { PartyIdSchema } from "#infrastructure/http/schemas/party-id.schema.js";

interface Deps {
  paymentsSummaryGetUseCase: PaymentsSummaryGetUseCase;
}

export default class PaymentController {
  private readonly paymentsSummaryGetUseCase: PaymentsSummaryGetUseCase;

  constructor(deps: Deps) {
    this.paymentsSummaryGetUseCase = deps.paymentsSummaryGetUseCase;
  }

  getPaymentsSummary = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const paymentsSummary = await this.paymentsSummaryGetUseCase.execute(
        res.locals.user,
        paymentSummaryGetToDomainMapper(req.params as PartyIdSchema),
      );
      res.success(paymentsSummary);
    } catch (error) {
      next(error);
    }
  };
}
