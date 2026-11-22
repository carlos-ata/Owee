import type { IBalanceRepository } from "#balance/domain/repositories/balance.repository.js";

import type { User } from "#auth/domain/entities/user.entity.js";
import type { CounterpartyBalanceDetail } from "#balance/domain/entities/counterparty-balance-detail.entity.js";
import type { CounterpartyBalanceDetailGetDTO } from "#balance/application/dto/counterparty-balance-detail-get.dto.js";

interface Deps {
  balanceRepository: IBalanceRepository;
}

export default class CounterpartyBalanceDetailGetUseCase {
  private readonly balanceRepository: IBalanceRepository;

  constructor(deps: Deps) {
    this.balanceRepository = deps.balanceRepository;
  }

  async execute(
    user: User,
    data: CounterpartyBalanceDetailGetDTO,
  ): Promise<CounterpartyBalanceDetail> {
    return this.balanceRepository.getBalanceDetailByPerson(
      user.id,
      data.partyId,
      data.type,
    );
  }
}
