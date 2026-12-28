import { Router } from "express";

import { authenticate } from "#infrastructure/middleware/auth.js";
import validation from "#infrastructure/middleware/validation.js";

import { counterpartyBalanceDetailGetSchema } from "#balance/infrastructure/http/schemas/counterparty-balance-detail-get.schema.js";
import { partyIdSchema } from "#infrastructure/http/schemas/party-id.schema.js";

import type ExpressBalanceController from "#balance/infrastructure/http/balance.controller.js";

export default function createBalanceRouter(
  controller: ExpressBalanceController,
) {
  const router: Router = Router();

  /**
   * @openapi
   * /balance:
   *   get:
   *     tags: [Balance]
   *     summary: Obtener el saldo del usuario autenticado
   *     description: >
   *       Suma las deudas activas y confirmadas del usuario: `receivable` es lo que le
   *       deben, `payable` es lo que debe. `count` es la cantidad de deudas detrás de
   *       cada monto.
   *     security:
   *       - cookieAuth: []
   *     responses:
   *       200:
   *         description: Saldo calculado
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/ApiSuccess'
   *                 - type: object
   *                   properties:
   *                     data:
   *                       $ref: '#/components/schemas/BalanceResponse'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   */
  router.get("/", authenticate, controller.getBalance);

  /**
   * @openapi
   * /balance/counterpartie:
   *   get:
   *     tags: [Balance]
   *     summary: Obtener el saldo del usuario autenticado desglosado por contraparte
   *     description: >
   *       Devuelve, para cada persona con la que el usuario autenticado tiene deudas
   *       activas o confirmadas, lo que esa persona le debe (`receivable`) y lo que el
   *       usuario le debe a ella (`payable`), junto con hasta 5 conceptos recientes.
   *     security:
   *       - cookieAuth: []
   *     responses:
   *       200:
   *         description: Saldo por contraparte calculado
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/ApiSuccess'
   *                 - type: object
   *                   properties:
   *                     data:
   *                       type: array
   *                       items:
   *                         $ref: '#/components/schemas/CounterpartyBalanceResponse'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   */
  router.get("/counterpartie", authenticate, controller.getBalanceByPerson);

  /**
   * @openapi
   * /balance/personal:
   *   get:
   *     tags: [Balance]
   *     summary: Obtener el detalle de las deudas personales del usuario autenticado
   *     description: >
   *       Devuelve los conceptos (deudas) activos y confirmados que el usuario
   *       autenticado tiene sin contraparte (deudas personales), junto con el monto
   *       pendiente total. No requiere `partyId` ni `type`.
   *     security:
   *       - cookieAuth: []
   *     responses:
   *       200:
   *         description: Detalle de saldo personal calculado
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/ApiSuccess'
   *                 - type: object
   *                   properties:
   *                     data:
   *                       $ref: '#/components/schemas/CounterpartyBalanceDetailResponse'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   */
  router.get("/personal", authenticate, controller.getBalanceDetailByPerson);

  /**
   * @openapi
   * /balance/counterpartie/{partyId}:
   *   get:
   *     tags: [Balance]
   *     summary: Obtener el detalle del saldo del usuario autenticado con una contraparte
   *     description: >
   *       Devuelve los conceptos (deudas) activos y confirmados entre el usuario
   *       autenticado y `partyId` para el sentido de deuda indicado por `type`
   *       (`PAYABLE` = el usuario le debe a `partyId`, `RECEIVABLE` = `partyId` le
   *       debe al usuario), junto con el monto pendiente total.
   *     security:
   *       - cookieAuth: []
   *     parameters:
   *       - in: path
   *         name: partyId
   *         required: true
   *         schema:
   *           type: string
   *       - in: query
   *         name: type
   *         required: true
   *         schema:
   *           type: string
   *           enum: [PAYABLE, RECEIVABLE]
   *     responses:
   *       200:
   *         description: Detalle de saldo con la contraparte calculado
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/ApiSuccess'
   *                 - type: object
   *                   properties:
   *                     data:
   *                       $ref: '#/components/schemas/CounterpartyBalanceDetailResponse'
   *       400:
   *         $ref: '#/components/responses/ValidationFailed'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   */
  router.get(
    "/counterpartie/:partyId",
    authenticate,
    validation({ params: partyIdSchema }),
    validation({ query: counterpartyBalanceDetailGetSchema }),
    controller.getBalanceDetailByPerson,
  );

  return router;
}
