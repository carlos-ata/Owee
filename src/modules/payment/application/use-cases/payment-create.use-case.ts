import type { IPaymentRepository } from "#payment/domain/repositories/payment.repository.js";
import type { IBalanceRepository } from "#balance/domain/repositories/balance.repository.js";
import type { IAuthRepository } from "#auth/domain/repositories/auth.repository.js";
import { error } from "#domain/errors/app-error.js";

import type { User } from "#auth/domain/entities/user.entity.js";
import { Payment } from "#payment/domain/entities/payment.entity.js";
import type { PaymentDetailCreateProps } from "#payment/domain/entities/payment-detail.entity.js";
import { toCents } from "#domain/shared/functions/money.js";
import type { PaymentCreateDTO } from "#payment/application/dto/payment-create.dto.js";

import { DebtType } from "#debt/domain/entities/debt.entity.js";

interface Deps {
  paymentRepository: IPaymentRepository;
  balanceRepository: IBalanceRepository;
  authRepository: IAuthRepository;
}

export default class PaymentCreateUseCase {
  private readonly paymentRepository: IPaymentRepository;
  private readonly balanceRepository: IBalanceRepository;
  private readonly authRepository: IAuthRepository;

  constructor(deps: Deps) {
    this.paymentRepository = deps.paymentRepository;
    this.balanceRepository = deps.balanceRepository;
    this.authRepository = deps.authRepository;
  }

  async execute(user: User, paymentData: PaymentCreateDTO) {
    if (paymentData.creditorId !== null) {
      const validPartyUser = await this.authRepository.findById(
        paymentData.creditorId,
      );

      if (!validPartyUser)
        throw error.notFound("El usuario de la otra parte no existe");
    }

    const balance = await this.balanceRepository.getBalanceDetailByPerson(
      user.id,
      paymentData.creditorId,
      DebtType.PAYABLE,
    );

    const conceptsById = new Map(
      balance.concepts.map((concept) => [concept.id, concept]),
    );

    const details: PaymentDetailCreateProps[] = [];
    let detailsTotal = 0;

    for (const detail of paymentData.details) {
      const concept = conceptsById.get(detail.debtId);

      if (!concept) {
        throw error.badRequest(
          `La deuda ${detail.debtId} no existe en el balance`,
        );
      }

      const detailCents = toCents(detail.amount);

      if (detailCents > toCents(concept.remainingAmount)) {
        throw error.badRequest(
          `El monto de la deuda ${detail.debtId} excede lo pendiente (${concept.remainingAmount})`,
        );
      }

      detailsTotal += detailCents;

      details.push({
        debtId: detail.debtId,
        amount: detail.amount,
        type: concept.type,
      });
    }

    if (detailsTotal !== toCents(paymentData.amount)) {
      throw error.badRequest(
        "El monto del pago no coincide con la suma de los detalles",
      );
    }

    const payment = Payment.create({
      creatorId: user.id,
      debtorId: user.id,
      creditorId: paymentData.creditorId,
      details,
    });

    return this.paymentRepository.create(payment);
  }
}
