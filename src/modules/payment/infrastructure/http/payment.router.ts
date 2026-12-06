import { Router } from "express";

import { authenticate } from "#infrastructure/middleware/auth.js";
import validation from "#infrastructure/middleware/validation.js";

import type ExpressPaymentController from "#payment/infrastructure/http/payment.controller.js";

import { partyIdSchema } from "#infrastructure/http/schemas/party-id.schema.js";

export default function createPaymentRouter(
  controller: ExpressPaymentController,
) {
  const router: Router = Router();

  /**
   * @openapi
   * /payment/counterpartie/{partyId}:
   *   get:
   *     tags: [Payment]
   *     summary: Obtener el resumen de pagos pendientes con una contraparte
   *     description: >
   *       Devuelve el monto total pendiente (`outstandingAmount`) y los conceptos de
   *       deuda que el usuario autenticado debe (`PAYABLE`) a `partyId`.
   *     security:
   *       - cookieAuth: []
   *     parameters:
   *       - in: path
   *         name: partyId
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Resumen de pagos calculado
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/ApiSuccess'
   *                 - type: object
   *                   properties:
   *                     data:
   *                       $ref: '#/components/schemas/PaymentSummaryResponse'
   *       400:
   *         $ref: '#/components/responses/ValidationFailed'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   */
  router.get(
    "/counterpartie/:partyId",
    authenticate,
    validation({ params: partyIdSchema }),
    controller.getPaymentsSummary,
  );

  /**
   * @openapi
   * /payment/counterpartie/{partyId}/unified:
   *   get:
   *     tags: [Payment]
   *     summary: Obtener el saldo unificado de deudas con una contraparte
   *     description: >
   *       Devuelve el monto total pendiente (`outstandingAmount`) y los conceptos de
   *       deuda activos y confirmados entre el usuario autenticado y `partyId`,
   *       combinando ambos sentidos de la deuda (lo que el usuario debe y lo que le
   *       deben).
   *     security:
   *       - cookieAuth: []
   *     parameters:
   *       - in: path
   *         name: partyId
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Saldo unificado calculado
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/ApiSuccess'
   *                 - type: object
   *                   properties:
   *                     data:
   *                       $ref: '#/components/schemas/PaymentSummaryResponse'
   *       400:
   *         $ref: '#/components/responses/ValidationFailed'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   */
  router.get(
    "/counterpartie/:partyId/unified",
    authenticate,
    validation({ params: partyIdSchema }),
    controller.getUnifiedBalance,
  );

  return router;
}
