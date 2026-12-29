/**
 * Componentes OpenAPI del módulo `contact`.
 *
 * @openapi
 * components:
 *   schemas:
 *     ContactAddRequest:
 *       type: object
 *       required: [contact]
 *       properties:
 *         contact:
 *           type: object
 *           required: [addresseeId]
 *           properties:
 *             addresseeId:
 *               type: string
 *               minLength: 1
 *               description: >
 *                 Id del usuario al que se envía la solicitud. No puede ser el id
 *                 del propio usuario autenticado.
 *               example: "a7Fd3LpW9sYbC1qH"
 *
 *     ContactResponse:
 *       type: object
 *       required: [id, createdAt, requesterId, addresseeId]
 *       properties:
 *         id:
 *           type: integer
 *           example: 7
 *         createdAt:
 *           type: string
 *           format: date-time
 *         requesterId:
 *           type: string
 *           description: Quien envió la solicitud.
 *           example: "k2Jh8QmN4xTzV6rB"
 *         addresseeId:
 *           type: string
 *           description: Quien la recibe.
 *           example: "a7Fd3LpW9sYbC1qH"
 */
export {};
