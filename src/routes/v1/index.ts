import { Router } from "express";

import { container } from "#infrastructure/container/container.js";

import createAuthRouter from "#modules/auth/infrastructure/http/auth.router.js";
import createDebtRouter from "#modules/debt/infrastructure/http/debt.router.js";
import createBalanceRouter from "#modules/balance/infrastructure/http/balance.router.js";
import createPaymentRouter from "#modules/payment/infrastructure/http/payment.router.js";
import createContactRouter from "#modules/contact/infrastructure/http/contact.router.js";

const router: Router = Router();

router.use("/auth", createAuthRouter(container.resolve("authController")));

router.use("/debt", createDebtRouter(container.resolve("debtController")));

router.use(
  "/balance",
  createBalanceRouter(container.resolve("balanceController")),
);

router.use(
  "/payment",
  createPaymentRouter(container.resolve("paymentController")),
);

router.use(
  "/contact",
  createContactRouter(container.resolve("contactController")),
);

export default router;
