import { createContainer, InjectionMode, asValue, asClass } from "awilix";
import { auth } from "#infrastructure/auth/auth.js";
import { db } from "#prisma/db.js";

import type { IAuthRepository } from "#auth/domain/repositories/auth.repository.js";
import type { IDebtRepository } from "#debt/domain/repositories/debt.repository.js";
import type { IBalanceRepository } from "#balance/domain/repositories/balance.repository.js";
import type { IPaymentRepository } from "#payment/domain/repositories/payment.repository.js";
import type { IIdempotencyRepository } from "#idempotency/domain/repositories/idempotency.repository.js";
import type { IContactRepository } from "#contact/domain/repositories/contact.repository.js";
import type { IUnitOfWork } from "#domain/shared/unit-of-work.js";

import PgSqlUnitOfWork from "#infrastructure/database/pgsql-unit-of-work.js";

import PgSqlAuthRepository from "#auth/infrastructure/repositories/pgsql-auth.repository.js";
import PgSqlDebtRepository from "#debt/infrastructure/repositories/pgsql-debt.repository.js";
import PgSqlBalanceRepository from "#balance/infrastructure/repositories/pgsql-balance.repository.js";
import PgSqlPaymentRepository from "#payment/infrastructure/repositories/pgsql-payment.repository.js";
import PgSqlIdempotencyRepository from "#idempotency/infrastructure/repositories/pgsql-idempotency.repository.js";
import PgSqlContactRepository from "#contact/infrastructure/repositories/pgsql-contact.repository.js";

import SignUpEmailUseCase from "#auth/application/use-cases/sign-up-email.use-case.js";
import SignInEmailUseCase from "#auth/application/use-cases/sign-in-email.use-case.js";
import SignOutUseCase from "#auth/application/use-cases/sign-out-email.use-case.js";
import GetSessionUseCase from "#auth/application/use-cases/get-session.use-case.js";
import DebtCreateUseCase from "#debt/application/use-cases/debt-create.use-case.js";
import DebtCancelUseCase from "#debt/application/use-cases/debt-cancel.use-case.js";
import DebtConfirmUseCase from "#debt/application/use-cases/debt-confirm.use-case.js";
import BalanceGetUseCase from "#balance/application/use-cases/balance-get.use-case.js";
import CounterpartyBalanceGetUseCase from "#balance/application/use-cases/counterparty-balance-get.use-case.js";
import CounterpartyBalanceDetailGetUseCase from "#balance/application/use-cases/counterparty-balance-detail-get.use-case.js";
import PaymentsSummaryGetUseCase from "#payment/application/use-cases/payments-summary-get.use-case.js";
import UnifiedBalanceGetUseCase from "#payment/application/use-cases/unified-balance-get.use-case.js";
import PaymentCreateUseCase from "#payment/application/use-cases/payment-create.use-case.js";
import PaymentUnifiedCreateUseCase from "#payment/application/use-cases/payment-unified-create.use-case.js";
import IdempotencyBeginUseCase from "#idempotency/application/use-cases/idempotency-begin.use-case.js";
import IdempotencyCompleteUseCase from "#idempotency/application/use-cases/idempotency-complete.use-case.js";
import ContactAddUseCase from "#contact/application/use-cases/contact-add.use-case.js";
import ContactCancelUseCase from "#contact/application/use-cases/contact-cancel.use-case.js";
import ContactRejectUseCase from "#contact/application/use-cases/contact-reject.use-case.js";
import ContactAcceptUseCase from "#contact/application/use-cases/contact-accept.use-case.js";
import ContactRemoveUseCase from "#contact/application/use-cases/contact-remove.use-case.js";

import ExpressAuthController from "#auth/infrastructure/http/auth.controller.js";
import ExpressDebtController from "#debt/infrastructure/http/debt.controller.js";
import ExpressBalanceController from "#balance/infrastructure/http/balance.controller.js";
import ExpressPaymentController from "#payment/infrastructure/http/payment.controller.js";
import ExpressContactController from "#contact/infrastructure/http/contact.controller.js";

interface Cradle {
  db: typeof db;
  auth: typeof auth;
  authRepository: IAuthRepository;
  debtRepository: IDebtRepository;
  balanceRepository: IBalanceRepository;
  paymentRepository: IPaymentRepository;
  idempotencyRepository: IIdempotencyRepository;
  contactRepository: IContactRepository;
  unitOfWork: IUnitOfWork;

  signUpEmailUseCase: SignUpEmailUseCase;
  signInEmailUseCase: SignInEmailUseCase;
  signOutUseCase: SignOutUseCase;
  getSessionUseCase: GetSessionUseCase;
  debtCreateUseCase: DebtCreateUseCase;
  debtCancelUseCase: DebtCancelUseCase;
  debtConfirmUseCase: DebtConfirmUseCase;
  balanceGetUseCase: BalanceGetUseCase;
  counterpartyBalanceGetUseCase: CounterpartyBalanceGetUseCase;
  counterpartyBalanceDetailGetUseCase: CounterpartyBalanceDetailGetUseCase;
  paymentsSummaryGetUseCase: PaymentsSummaryGetUseCase;
  unifiedBalanceGetUseCase: UnifiedBalanceGetUseCase;
  paymentCreateUseCase: PaymentCreateUseCase;
  paymentUnifiedCreateUseCase: PaymentUnifiedCreateUseCase;
  idempotencyBeginUseCase: IdempotencyBeginUseCase;
  idempotencyCompleteUseCase: IdempotencyCompleteUseCase;
  contactAddUseCase: ContactAddUseCase;
  contactCancelUseCase: ContactCancelUseCase;
  contactRejectUseCase: ContactRejectUseCase;
  contactAcceptUseCase: ContactAcceptUseCase;
  contactRemoveUseCase: ContactRemoveUseCase;

  authController: ExpressAuthController;
  debtController: ExpressDebtController;
  balanceController: ExpressBalanceController;
  paymentController: ExpressPaymentController;
  contactController: ExpressContactController;
}

export const container = createContainer<Cradle>({
  injectionMode: InjectionMode.PROXY,
  strict: true,
});

container.register({
  db: asValue(db),
  auth: asValue(auth),

  authRepository: asClass(PgSqlAuthRepository).singleton(),
  debtRepository: asClass(PgSqlDebtRepository).singleton(),
  balanceRepository: asClass(PgSqlBalanceRepository).singleton(),
  paymentRepository: asClass(PgSqlPaymentRepository).singleton(),
  idempotencyRepository: asClass(PgSqlIdempotencyRepository).singleton(),
  contactRepository: asClass(PgSqlContactRepository).singleton(),
  unitOfWork: asClass(PgSqlUnitOfWork).singleton(),

  signUpEmailUseCase: asClass(SignUpEmailUseCase).singleton(),
  signInEmailUseCase: asClass(SignInEmailUseCase).singleton(),
  signOutUseCase: asClass(SignOutUseCase).singleton(),
  getSessionUseCase: asClass(GetSessionUseCase).singleton(),
  debtCreateUseCase: asClass(DebtCreateUseCase).singleton(),
  debtCancelUseCase: asClass(DebtCancelUseCase).singleton(),
  debtConfirmUseCase: asClass(DebtConfirmUseCase).singleton(),
  balanceGetUseCase: asClass(BalanceGetUseCase).singleton(),
  counterpartyBalanceGetUseCase: asClass(
    CounterpartyBalanceGetUseCase,
  ).singleton(),
  counterpartyBalanceDetailGetUseCase: asClass(
    CounterpartyBalanceDetailGetUseCase,
  ).singleton(),
  paymentsSummaryGetUseCase: asClass(PaymentsSummaryGetUseCase).singleton(),
  unifiedBalanceGetUseCase: asClass(UnifiedBalanceGetUseCase).singleton(),
  paymentCreateUseCase: asClass(PaymentCreateUseCase).singleton(),
  paymentUnifiedCreateUseCase: asClass(
    PaymentUnifiedCreateUseCase,
  ).singleton(),
  idempotencyBeginUseCase: asClass(IdempotencyBeginUseCase).singleton(),
  idempotencyCompleteUseCase: asClass(IdempotencyCompleteUseCase).singleton(),
  contactAddUseCase: asClass(ContactAddUseCase).singleton(),
  contactCancelUseCase: asClass(ContactCancelUseCase).singleton(),
  contactRejectUseCase: asClass(ContactRejectUseCase).singleton(),
  contactAcceptUseCase: asClass(ContactAcceptUseCase).singleton(),
  contactRemoveUseCase: asClass(ContactRemoveUseCase).singleton(),

  authController: asClass(ExpressAuthController).singleton(),
  debtController: asClass(ExpressDebtController).singleton(),
  balanceController: asClass(ExpressBalanceController).singleton(),
  paymentController: asClass(ExpressPaymentController).singleton(),
  contactController: asClass(ExpressContactController).singleton(),
});
