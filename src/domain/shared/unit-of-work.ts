import type { IAuthRepository } from "#auth/domain/repositories/auth.repository.js";
import type { IDebtRepository } from "#debt/domain/repositories/debt.repository.js";
import type { IBalanceRepository } from "#balance/domain/repositories/balance.repository.js";
import type { IPaymentRepository } from "#payment/domain/repositories/payment.repository.js";

export interface TransactionalRepositories {
  authRepository: IAuthRepository;
  debtRepository: IDebtRepository;
  balanceRepository: IBalanceRepository;
  paymentRepository: IPaymentRepository;
}

export interface IUnitOfWork {
  run<T>(work: (repos: TransactionalRepositories) => Promise<T>): Promise<T>;
}
