import type BalanceGetUseCase from "#balance/application/use-cases/balance-get.use-case.js";
import type CounterpartyBalanceGetUseCase from "#balance/application/use-cases/counterparty-balance-get.use-case.js";
import type CounterpartyBalanceDetailGetUseCase from "#balance/application/use-cases/counterparty-balance-detail-get.use-case.js";
import type { Request, Response, NextFunction } from "express";

import { balanceGetToResponseDto } from "#balance/infrastructure/http/dto/balance-get-response.dto.js";
import { counterpartyBalanceGetToResponseDto } from "#balance/infrastructure/http/dto/counterparty-balance-get-response.dto.js";
import { counterpartyBalanceDetailGetToResponseDto } from "#balance/infrastructure/http/dto/counterparty-balance-detail-get-response.dto.js";
import { counterpartyBalanceDetailGetToDomainMapper } from "#balance/infrastructure/http/mappers/counterparty-balance-detail-get-to-domain.mapper.js";
import type { CounterpartyBalanceDetailGetSchema } from "#balance/infrastructure/http/schemas/counterparty-balance-detail-get.schema.js";
import type { PartyIdSchema } from "#infrastructure/http/schemas/party-id.schema.js";

interface Deps {
  balanceGetUseCase: BalanceGetUseCase;
  counterpartyBalanceGetUseCase: CounterpartyBalanceGetUseCase;
  counterpartyBalanceDetailGetUseCase: CounterpartyBalanceDetailGetUseCase;
}

export default class BalanceController {
  private readonly balanceGetUseCase: BalanceGetUseCase;
  private readonly counterpartyBalanceGetUseCase: CounterpartyBalanceGetUseCase;
  private readonly counterpartyBalanceDetailGetUseCase: CounterpartyBalanceDetailGetUseCase;

  constructor(deps: Deps) {
    this.balanceGetUseCase = deps.balanceGetUseCase;
    this.counterpartyBalanceGetUseCase = deps.counterpartyBalanceGetUseCase;
    this.counterpartyBalanceDetailGetUseCase =
      deps.counterpartyBalanceDetailGetUseCase;
  }

  getBalance = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const balance = await this.balanceGetUseCase.execute(res.locals.user);
      res.success(balanceGetToResponseDto(balance));
    } catch (error) {
      next(error);
    }
  };

  getBalanceByPerson = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const counterpartyBalance =
        await this.counterpartyBalanceGetUseCase.execute(res.locals.user);
      res.success(counterpartyBalanceGetToResponseDto(counterpartyBalance));
    } catch (error) {
      next(error);
    }
  };

  getBalanceDetailByPerson = async (
    req: Request<
      PartyIdSchema,
      unknown,
      unknown,
      CounterpartyBalanceDetailGetSchema
    >,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const counterpartyBalanceDetail =
        await this.counterpartyBalanceDetailGetUseCase.execute(
          res.locals.user,
          counterpartyBalanceDetailGetToDomainMapper({
            ...req.params,
            ...req.query,
          }),
        );
      res.success(
        counterpartyBalanceDetailGetToResponseDto(counterpartyBalanceDetail),
      );
    } catch (error) {
      next(error);
    }
  };
}
