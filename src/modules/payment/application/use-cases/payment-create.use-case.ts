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
import type { IUnitOfWork } from "#domain/shared/unit-of-work.js";

interface Deps {
  unitOfWork: IUnitOfWork;
}

export default class PaymentCreateUseCase {
  private readonly unitOfWork: IUnitOfWork;

  constructor(deps: Deps) {
    this.unitOfWork = deps.unitOfWork;
  }

  async execute(user: User, paymentData: PaymentCreateDTO) {
    return this.unitOfWork.run(
      async ({ paymentRepository, balanceRepository, authRepository }) => {
        if (paymentData.creditorId !== null) {
          const validPartyUser = await authRepository.findById(
            paymentData.creditorId,
          );

          if (!validPartyUser)
            throw error.notFound("El usuario de la otra parte no existe");
        }

        const balance = await balanceRepository.getBalanceDetailByPerson(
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

        return paymentRepository.create(payment);
      },
    );
  }
}
