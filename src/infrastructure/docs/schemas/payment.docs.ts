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
 */
export {};
