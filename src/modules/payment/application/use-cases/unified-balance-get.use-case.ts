import type { IBalanceRepository } from "#balance/domain/repositories/balance.repository.js";

import type { User } from "#auth/domain/entities/user.entity.js";
import type { CounterpartyBalanceDetail } from "#balance/domain/entities/counterparty-balance-detail.entity.js";
import type { PaymentCounterpartyBalanceGetDTO } from "#payment/application/dto/payment-counterparty-balance-get.dto.js";
import { toCents } from "#domain/shared/functions/money.js";
import { error } from "#domain/errors/app-error.js";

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
    if (!data.partyId) {
      throw error.badRequest("El partyId es obligatorio para el pago unificado");
    }
    if (data.partyId === user.id) {
      throw error.badRequest("El partyId no puede ser igual al ID del usuario");
    }
    const balance = await this.balanceRepository.getUnifiedBalanceByPerson(
      user.id,
      data.partyId,
    );

    if (toCents(balance.outstandingAmount) < 0) {
      throw error.badRequest(
        "Solo quien tiene saldo pendiente por pagar puede realizar el pago unificado.",
      );
    }

    return balance;
  }
}
