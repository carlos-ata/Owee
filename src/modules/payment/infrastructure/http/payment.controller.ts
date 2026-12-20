import type PaymentsSummaryGetUseCase from "#modules/payment/application/use-cases/payments-summary-get.use-case.js";
import type UnifiedBalanceGetUseCase from "#modules/payment/application/use-cases/unified-balance-get.use-case.js";
import type PaymentCreateUseCase from "#payment/application/use-cases/payment-create.use-case.js";
import type PaymentUnifiedCreateUseCase from "#payment/application/use-cases/payment-unified-create.use-case.js";
import type { Request, Response, NextFunction } from "express";

import { paymentSummaryGetToDomainMapper } from "#payment/infrastructure/http/mappers/payment-summary-get-to-domain.mapper.js";
import { paymentCreateToDomainMapper } from "#payment/infrastructure/http/mappers/payment-create-to-domain.mapper.js";
import { paymentSummaryGetToResponseDto } from "#payment/infrastructure/http/dto/payment-summary-get-response.dto.js";
import { paymentIdentityToResponseMapper } from "#payment/infrastructure/http/dto/payment-identity-response.dto.js";
import type { PartyIdSchema } from "#infrastructure/http/schemas/party-id.schema.js";
import type { PaymentCreateSchema } from "#payment/infrastructure/http/schemas/payment-create.schema.js";
import type { PaymentUnifiedCreateSchema } from "#payment/infrastructure/http/schemas/payment-unified-create.schema.js";
import { paymentUnifiedCreateToDomainMapper } from "#payment/infrastructure/http/mappers/payment-unified-create-to-domain.mapper.js";

interface Deps {
  paymentUnifiedCreateUseCase: PaymentUnifiedCreateUseCase;
  paymentsSummaryGetUseCase: PaymentsSummaryGetUseCase;
  unifiedBalanceGetUseCase: UnifiedBalanceGetUseCase;
  paymentCreateUseCase: PaymentCreateUseCase;
}

export default class PaymentController {
  private readonly paymentsSummaryGetUseCase: PaymentsSummaryGetUseCase;
  private readonly unifiedBalanceGetUseCase: UnifiedBalanceGetUseCase;
  private readonly paymentCreateUseCase: PaymentCreateUseCase;
  private readonly paymentUnifiedCreateUseCase: PaymentUnifiedCreateUseCase;

  constructor(deps: Deps) {
    this.paymentUnifiedCreateUseCase = deps.paymentUnifiedCreateUseCase;
    this.paymentsSummaryGetUseCase = deps.paymentsSummaryGetUseCase;
    this.unifiedBalanceGetUseCase = deps.unifiedBalanceGetUseCase;
    this.paymentCreateUseCase = deps.paymentCreateUseCase;
  }

  createPayment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payment = await this.paymentCreateUseCase.execute(
        res.locals.user,
        paymentCreateToDomainMapper(req.body as PaymentCreateSchema),
      );
      res.success(paymentIdentityToResponseMapper(payment), 201);
    } catch (error) {
      next(error);
    }
  };

  createUnifiedPayment = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const payment = await this.paymentUnifiedCreateUseCase.execute(
        res.locals.user,
        paymentUnifiedCreateToDomainMapper(
          req.body as PaymentUnifiedCreateSchema,
        ),
      );
      res.success(paymentIdentityToResponseMapper(payment), 201);
    } catch (error) {
      next(error);
    }
  };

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
