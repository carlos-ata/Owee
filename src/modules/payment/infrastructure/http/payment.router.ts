import { Router } from "express";

import { authenticate } from "#infrastructure/middleware/auth.js";
import validation from "#infrastructure/middleware/validation.js";
import { idempotency } from "#infrastructure/middleware/idempotency.js";

import type ExpressPaymentController from "#payment/infrastructure/http/payment.controller.js";

import { partyIdSchema } from "#infrastructure/http/schemas/party-id.schema.js";
import { paymentCreateSchema } from "#payment/infrastructure/http/schemas/payment-create.schema.js";
import { paymentUnifiedCreateSchema } from "#payment/infrastructure/http/schemas/payment-unified-create.schema.js";
import { paymentPersonalCreateSchema } from "#payment/infrastructure/http/schemas/payment-personal-create.schema.js";

export default function createPaymentRouter(
  controller: ExpressPaymentController,
) {
  const router: Router = Router();

  /**
   * @openapi
   * /payment:
   *   post:
   *     tags: [Payment]
   *     summary: Registrar un pago a una contraparte
   *     description: >
   *       Registra un pago del usuario autenticado (deudor) hacia `creditorId`,
   *       repartido entre las deudas indicadas en `debts`. Cada deuda debe existir
   *       en el balance con esa contraparte y su monto no puede exceder lo pendiente.
   *       La suma de los montos de `debts` debe coincidir con `amount`.
   *     security:
   *       - cookieAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/PaymentCreateRequest'
   *     responses:
   *       201:
   *         description: Pago registrado
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/ApiSuccess'
   *                 - type: object
   *                   properties:
   *                     statusCode: { type: integer, example: 201 }
   *                     data:
   *                       $ref: '#/components/schemas/PaymentIdentityResponse'
   *       400:
   *         description: >
   *           El cuerpo no pasó la validación de Zod, una deuda no existe en el
   *           balance, un monto excede lo pendiente, o `amount` no coincide con la
   *           suma de los detalles.
   *         content:
   *           application/json:
   *             schema:
   *               oneOf:
   *                 - $ref: '#/components/schemas/ValidationError'
   *                 - $ref: '#/components/schemas/ApiError'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   */
  router.post(
    "/",
    authenticate,
    validation({ body: paymentCreateSchema }),
    idempotency,
    controller.createPayment,
  );

  router.post(
    "/personal",
    authenticate,
    validation({ body: paymentPersonalCreateSchema }),
    idempotency,
    controller.createPayment,
  );

  /**
   * @openapi
   * /payment/unified:
   *   post:
   *     tags: [Payment]
   *     summary: Registrar un pago unificado a una contraparte
   *     description: >
   *       Reconcilia todos los conceptos pendientes del usuario autenticado con
   *       `creditorId` en una única deuda y registra el pago sobre ella. `amount`
   *       no puede exceder el total pendiente.
   *     security:
   *       - cookieAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [payment]
   *             properties:
   *               payment:
   *                 type: object
   *                 required: [amount, creditorId]
   *                 properties:
   *                   amount: { type: string, example: "100.00" }
   *                   creditorId: { type: string }
   *     responses:
   *       201:
   *         description: Pago unificado registrado
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/ApiSuccess'
   *                 - type: object
   *                   properties:
   *                     statusCode: { type: integer, example: 201 }
   *                     data:
   *                       $ref: '#/components/schemas/PaymentIdentityResponse'
   *       400:
   *         description: >
   *           Validación fallida, sin conceptos pendientes, sin saldo por pagar o
   *           monto mayor a la deuda pendiente.
   *         content:
   *           application/json:
   *             schema:
   *               oneOf:
   *                 - $ref: '#/components/schemas/ValidationError'
   *                 - $ref: '#/components/schemas/ApiError'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   *       404:
   *         description: El acreedor no existe
   */
  router.post(
    "/unified",
    authenticate,
    validation({ body: paymentUnifiedCreateSchema }),
    idempotency,
    controller.createUnifiedPayment,
  );

  /**
   * @openapi
   * /payment/personal:
   *   get:
   *     tags: [Payment]
   *     summary: Obtener el resumen de pagos pendientes personales
   *     description: >
   *       Devuelve el monto total pendiente (`outstandingAmount`) y los conceptos de
   *       deuda personales (sin contraparte) del usuario autenticado. No requiere
   *       `partyId`.
   *     security:
   *       - cookieAuth: []
   *     responses:
   *       200:
   *         description: Resumen de pagos personales calculado
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/ApiSuccess'
   *                 - type: object
   *                   properties:
   *                     data:
   *                       $ref: '#/components/schemas/PaymentSummaryResponse'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   */
  router.get("/personal", authenticate, controller.getPaymentsSummary);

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
