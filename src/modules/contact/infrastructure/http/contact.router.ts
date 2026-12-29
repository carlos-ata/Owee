import { Router } from "express";

import { authenticate } from "#infrastructure/middleware/auth.js";
import validation from "#infrastructure/middleware/validation.js";

import type ContactController from "#contact/infrastructure/http/contact.controller.js";

import { contactAddSchema } from "#contact/infrastructure/http/schemas/contact-add.schema.js";
import { contactIdentitySchema } from "#contact/infrastructure/http/schemas/contact-identity.schema.js";

export default function createContactRouter(controller: ContactController) {
  const router: Router = Router();

  /**
   * @openapi
   * /contact:
   *   post:
   *     tags: [Contact]
   *     summary: Enviar una solicitud de contacto
   *     description: >
   *       Crea una solicitud pendiente del usuario autenticado hacia
   *       `addresseeId`. Solo puede haber una solicitud pendiente o aceptada por
   *       cada par de usuarios, sin importar quién la envió.
   *     security:
   *       - cookieAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/ContactAddRequest'
   *     responses:
   *       201:
   *         description: Solicitud creada
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/ApiSuccess'
   *                 - type: object
   *                   properties:
   *                     statusCode: { type: integer, example: 201 }
   *                     data:
   *                       $ref: '#/components/schemas/ContactResponse'
   *       400:
   *         description: >
   *           El cuerpo no pasó la validación de Zod, `addresseeId` es el propio
   *           usuario autenticado, o ya existe una solicitud pendiente o aceptada
   *           entre ambos usuarios.
   *         content:
   *           application/json:
   *             schema:
   *               oneOf:
   *                 - $ref: '#/components/schemas/ValidationError'
   *                 - $ref: '#/components/schemas/ApiError'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   *       404:
   *         description: El usuario destinatario (`addresseeId`) no existe
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiError'
   *       409:
   *         description: >
   *           La operación chocó con otra transacción simultánea y no se pudo
   *           completar tras varios intentos.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiError'
   */
  router.post(
    "/",
    authenticate,
    validation({ body: contactAddSchema }),
    controller.addContact,
  );

  /**
   * @openapi
   * /contact/{id}/cancel:
   *   patch:
   *     tags: [Contact]
   *     summary: Cancelar una solicitud de contacto
   *     description: >
   *       Cancela una solicitud pendiente. Solo puede hacerlo quien la envió. No
   *       borra el registro.
   *     security:
   *       - cookieAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: integer, minimum: 1 }
   *         description: Id de la solicitud de contacto
   *     responses:
   *       200:
   *         description: Solicitud cancelada
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/ApiSuccess'
   *                 - type: object
   *                   properties:
   *                     data:
   *                       $ref: '#/components/schemas/ContactResponse'
   *       400:
   *         description: >
   *           El `id` no pasó la validación de Zod, la solicitud no existe, o ya
   *           fue respondida o cancelada.
   *         content:
   *           application/json:
   *             schema:
   *               oneOf:
   *                 - $ref: '#/components/schemas/ValidationError'
   *                 - $ref: '#/components/schemas/ApiError'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   *       403:
   *         description: El usuario autenticado no es quien envió la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiError'
   *       409:
   *         description: >
   *           La operación chocó con otra transacción simultánea y no se pudo
   *           completar tras varios intentos.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiError'
   */
  router.patch(
    "/:id/cancel",
    authenticate,
    validation({ params: contactIdentitySchema }),
    controller.cancelContact,
  );

  /**
   * @openapi
   * /contact/{id}/reject:
   *   patch:
   *     tags: [Contact]
   *     summary: Rechazar una solicitud de contacto
   *     description: >
   *       Rechaza una solicitud pendiente. Solo puede hacerlo quien la recibió. No
   *       borra el registro.
   *     security:
   *       - cookieAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: integer, minimum: 1 }
   *         description: Id de la solicitud de contacto
   *     responses:
   *       200:
   *         description: Solicitud rechazada
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/ApiSuccess'
   *                 - type: object
   *                   properties:
   *                     data:
   *                       $ref: '#/components/schemas/ContactResponse'
   *       400:
   *         description: >
   *           El `id` no pasó la validación de Zod, la solicitud no existe, o ya
   *           fue respondida o cancelada.
   *         content:
   *           application/json:
   *             schema:
   *               oneOf:
   *                 - $ref: '#/components/schemas/ValidationError'
   *                 - $ref: '#/components/schemas/ApiError'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   *       403:
   *         description: El usuario autenticado no es quien recibió la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiError'
   *       409:
   *         description: >
   *           La operación chocó con otra transacción simultánea y no se pudo
   *           completar tras varios intentos.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiError'
   */
  router.patch(
    "/:id/reject",
    authenticate,
    validation({ params: contactIdentitySchema }),
    controller.rejectContact,
  );

  /**
   * @openapi
   * /contact/{id}/accept:
   *   patch:
   *     tags: [Contact]
   *     summary: Aceptar una solicitud de contacto
   *     description: >
   *       Acepta una solicitud pendiente. Solo puede hacerlo quien la recibió. No
   *       borra el registro.
   *     security:
   *       - cookieAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: integer, minimum: 1 }
   *         description: Id de la solicitud de contacto
   *     responses:
   *       200:
   *         description: Solicitud aceptada
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/ApiSuccess'
   *                 - type: object
   *                   properties:
   *                     data:
   *                       $ref: '#/components/schemas/ContactResponse'
   *       400:
   *         description: >
   *           El `id` no pasó la validación de Zod, la solicitud no existe, o ya
   *           fue respondida o cancelada.
   *         content:
   *           application/json:
   *             schema:
   *               oneOf:
   *                 - $ref: '#/components/schemas/ValidationError'
   *                 - $ref: '#/components/schemas/ApiError'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   *       403:
   *         description: El usuario autenticado no es quien recibió la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiError'
   *       409:
   *         description: >
   *           La operación chocó con otra transacción simultánea y no se pudo
   *           completar tras varios intentos.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiError'
   */
  router.patch(
    "/:id/accept",
    authenticate,
    validation({ params: contactIdentitySchema }),
    controller.acceptContact,
  );

  /**
   * @openapi
   * /contact/{id}:
   *   delete:
   *     tags: [Contact]
   *     summary: Eliminar un contacto
   *     description: >
   *       Termina un contacto aceptado. Puede hacerlo cualquiera de los dos
   *       usuarios. No borra el registro, y después pueden volver a enviarse
   *       una solicitud.
   *     security:
   *       - cookieAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: integer, minimum: 1 }
   *         description: Id del contacto
   *     responses:
   *       200:
   *         description: Contacto eliminado
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/ApiSuccess'
   *                 - type: object
   *                   properties:
   *                     data:
   *                       $ref: '#/components/schemas/ContactResponse'
   *       400:
   *         description: >
   *           El `id` no pasó la validación de Zod, el contacto no existe, o no
   *           está aceptado.
   *         content:
   *           application/json:
   *             schema:
   *               oneOf:
   *                 - $ref: '#/components/schemas/ValidationError'
   *                 - $ref: '#/components/schemas/ApiError'
   *       401:
   *         $ref: '#/components/responses/Unauthorized'
   *       403:
   *         description: El usuario autenticado no forma parte del contacto
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiError'
   *       409:
   *         description: >
   *           La operación chocó con otra transacción simultánea y no se pudo
   *           completar tras varios intentos.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ApiError'
   */
  router.delete(
    "/:id",
    authenticate,
    validation({ params: contactIdentitySchema }),
    controller.removeContact,
  );

  return router;
}
