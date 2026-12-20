import type { IUnitOfWork } from "#domain/shared/unit-of-work.js";
import { error } from "#domain/errors/app-error.js";

import type { User } from "#auth/domain/entities/user.entity.js";
import { Debt } from "#debt/domain/entities/debt.entity.js";
import { Payment } from "#payment/domain/entities/payment.entity.js";
import type { PaymentUnifiedCreateDTO } from "#payment/application/dto/payment-unified-create.dto.js";

import { fromCents, toCents } from "#domain/shared/functions/money.js";

import {
  DebtType,
  type DebtReconcileData,
} from "#debt/domain/entities/debt.entity.js";

interface Deps {
  unitOfWork: IUnitOfWork;
}

export default class PaymentUnifiedCreateUseCase {
  private readonly unitOfWork: IUnitOfWork;

  constructor(deps: Deps) {
    this.unitOfWork = deps.unitOfWork;
  }

  async execute(user: User, paymentData: PaymentUnifiedCreateDTO) {
    const now = new Date();

    return this.unitOfWork.run(
      async ({
        authRepository,
        balanceRepository,
        debtRepository,
        paymentRepository,
      }) => {
        const validPartyUser = await authRepository.findById(
          paymentData.creditorId,
        );

        if (!validPartyUser)
          throw error.notFound("El usuario de la otra parte no existe");

        const balance = await balanceRepository.getUnifiedBalanceByPerson(
          user.id,
          paymentData.creditorId,
        );

        const reconciledIds: number[] = [];

        let detailsTotal = 0;

        if (balance.concepts.length === 0) {
          throw error.badRequest(
            "No hay conceptos pendientes en el balance para esta deuda",
          );
        }

        if (toCents(balance.outstandingAmount) < 0) {
          throw error.badRequest(
            "Solo quien tiene saldo pendiente por pagar puede realizar el pago unificado.",
          );
        }

        for (const detail of balance.concepts) {
          const detailCents = toCents(detail.remainingAmount);

          detail.type === DebtType.PAYABLE
            ? (detailsTotal += detailCents)
            : (detailsTotal -= detailCents);

          reconciledIds.push(detail.id);
        }

        if (detailsTotal < toCents(paymentData.amount)) {
          throw error.badRequest(
            "El monto del pago no debe ser mayor que la deuda pendiente",
          );
        }

        const newDebt = Debt.create({
          creatorId: user.id,
          debtorId: user.id,
          creditorId: paymentData.creditorId,
          description: "Pago unificado de deuda",
          amount: fromCents(detailsTotal),
          isConfirmed: true,
        });

        const createdDebt = await debtRepository.create(newDebt);

        const newPayment = Payment.create({
          creatorId: user.id,
          debtorId: user.id,
          creditorId: paymentData.creditorId,
          details: [
            {
              debtId: createdDebt.id,
              amount: paymentData.amount,
              type: DebtType.PAYABLE,
            },
          ],
        });

        const createdPayment = await paymentRepository.create(newPayment);

        const reconcileData: DebtReconcileData = {
          ids: reconciledIds,
          reconciledIntoId: createdDebt.id,
          isSettled: true,
          updatedAt: now.toISOString(),
        };

        await debtRepository.reconcile(reconcileData);

        return createdPayment;
      },
    );
  }
}
