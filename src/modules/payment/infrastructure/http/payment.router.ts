import { Router } from "express";

import { authenticate } from "#infrastructure/middleware/auth.js";
import validation from "#infrastructure/middleware/validation.js";

import type ExpressPaymentController from "#payment/infrastructure/http/payment.controller.js";

import { partyIdSchema } from "#infrastructure/http/schemas/party-id.schema.js";

export default function createPaymentRouter(
  controller: ExpressPaymentController,
) {
  const router: Router = Router();

  router.get(
    "/counterpartie/:partyId",
    authenticate,
    validation({ params: partyIdSchema }),
    controller.getPaymentsSummary,
  );

  return router;
}
