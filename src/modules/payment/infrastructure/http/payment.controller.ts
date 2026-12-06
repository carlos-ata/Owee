import type PaymentsSummaryGetUseCase from "#modules/payment/application/use-cases/payments-summary-get.use-case.js";
import type UnifiedBalanceGetUseCase from "#modules/payment/application/use-cases/unified-balance-get.use-case.js";
import type { Request, Response, NextFunction } from "express";

import { paymentSummaryGetToDomainMapper } from "#payment/infrastructure/http/mappers/payment-summary-get-to-domain.mapper.js";
import { paymentSummaryGetToResponseDto } from "#payment/infrastructure/http/dto/payment-summary-get-response.dto.js";
import type { PartyIdSchema } from "#infrastructure/http/schemas/party-id.schema.js";

interface Deps {
  paymentsSummaryGetUseCase: PaymentsSummaryGetUseCase;
  unifiedBalanceGetUseCase: UnifiedBalanceGetUseCase;
}

export default class PaymentController {
  private readonly paymentsSummaryGetUseCase: PaymentsSummaryGetUseCase;
  private readonly unifiedBalanceGetUseCase: UnifiedBalanceGetUseCase;

  constructor(deps: Deps) {
    this.paymentsSummaryGetUseCase = deps.paymentsSummaryGetUseCase;
    this.unifiedBalanceGetUseCase = deps.unifiedBalanceGetUseCase;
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
      res.success(paymentSummaryGetToResponseDto(paymentsSummary));
    } catch (error) {
      next(error);
    }
  };

  getUnifiedBalance = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const unifiedBalance = await this.unifiedBalanceGetUseCase.execute(
        res.locals.user,
        paymentSummaryGetToDomainMapper(req.params as PartyIdSchema),
      );
      res.success(paymentSummaryGetToResponseDto(unifiedBalance));
    } catch (error) {
      next(error);
    }
  };
}
