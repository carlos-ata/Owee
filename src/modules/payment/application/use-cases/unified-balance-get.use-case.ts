import type { IBalanceRepository } from "#balance/domain/repositories/balance.repository.js";

import type { User } from "#auth/domain/entities/user.entity.js";
import type { CounterpartyBalanceDetail } from "#balance/domain/entities/counterparty-balance-detail.entity.js";
import type { PaymentCounterpartyBalanceGetDTO } from "#payment/application/dto/payment-counterparty-balance-get.dto.js";

interface Deps {
  balanceRepository: IBalanceRepository;
}

export default class UnifiedBalanceGetUseCase {
  private readonly balanceRepository: IBalanceRepository;

  constructor(deps: Deps) {
    this.balanceRepository = deps.balanceRepository;
  }

  async execute(
    user: User,
    data: PaymentCounterpartyBalanceGetDTO,
  ): Promise<CounterpartyBalanceDetail> {
    return this.balanceRepository.getUnifiedBalanceByPerson(
      user.id,
      data.partyId,
    );
  }
}
