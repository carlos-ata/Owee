/**
 * Componentes OpenAPI del módulo `payment`.
 *
 * Este archivo no exporta runtime: existe solo para alojar los `components.schemas`
 * reutilizables del módulo. Mantén el schema sincronizado con
 * `src/modules/payment/infrastructure/http/dto/payment-summary-get-response.dto.ts`.
 *
 * @openapi
 * components:
 *   schemas:
 *     PaymentSummaryResponse:
 *       type: object
 *       required: [outstandingAmount, concepts]
 *       properties:
 *         outstandingAmount:
 *           type: string
 *           description: Suma de `remainingAmount` de todos los conceptos devueltos.
 *           example: "200.00"
 *         concepts:
 *           type: array
 *           items:
 *             type: object
 *             required: [id, type, description, remainingAmount, date]
 *             properties:
 *               id:
 *                 type: integer
 *                 example: 2
 *               type:
 *                 type: string
 *                 enum: [PAYABLE, RECEIVABLE]
 *                 example: "PAYABLE"
 *               description:
 *                 type: string
 *                 example: "Pasa"
 *               remainingAmount:
 *                 type: string
 *                 example: "200.00"
 *               date:
 *                 type: string
 *                 example: "2026-12-05 22:05:56.021-06"
 *     PaymentCreateRequest:
 *       type: object
 *       required: [payment]
 *       properties:
 *         payment:
 *           type: object
 *           required: [amount, creditorId, debts]
 *           properties:
 *             amount:
 *               type: string
 *               description: Debe coincidir con la suma de los montos de `debts`.
 *               example: "150.00"
 *             creditorId:
 *               type: string
 *               example: "u_123"
 *             debts:
 *               type: array
 *               minItems: 1
 *               items:
 *                 type: object
 *                 required: [debtId, amount]
 *                 properties:
 *                   debtId:
 *                     type: integer
 *                     example: 2
 *                   amount:
 *                     type: string
 *                     description: No puede exceder el monto pendiente de la deuda.
 *                     example: "100.00"
 *     PaymentIdentityResponse:
 *       type: object
 *       required: [id]
 *       properties:
 *         id:
 *           type: integer
 *           example: 7
 */
export {};
