import type { IBalanceRepository } from "#balance/domain/repositories/balance.repository.js";

import { error } from "#domain/errors/app-error.js";

import type { User } from "#auth/domain/entities/user.entity.js";
import type { CounterpartyBalanceDetail } from "#balance/domain/entities/counterparty-balance-detail.entity.js";
import type { PaymentCounterpartyBalanceGetDTO } from "#payment/application/dto/payment-counterparty-balance-get.dto.js";
import { DebtType } from "#debt/domain/entities/debt.entity.js";

interface Deps {
  balanceRepository: IBalanceRepository;
}

export default class PaymentsSummaryGetUseCase {
  private readonly balanceRepository: IBalanceRepository;

  constructor(deps: Deps) {
    this.balanceRepository = deps.balanceRepository;
  }

  async execute(
    user: User,
    data: PaymentCounterpartyBalanceGetDTO,
  ): Promise<CounterpartyBalanceDetail> {
    if (data.partyId === user.id) {
      throw error.badRequest("El partyId no puede ser igual al ID del usuario");
    }
    return this.balanceRepository.getBalanceDetailByPerson(
      user.id,
      data.partyId,
      DebtType.PAYABLE,
    );
  }
}
