import { z } from "zod";

const amountSchema = z
  .string()
  .regex(/^\d{1,10}(\.\d{1,2})?$/, "Monto inválido, máximo 2 decimales")
  .refine((value) => Number(value) > 0, "El monto debe ser mayor a 0");

export const paymentPersonalCreateSchema = z.object({
  payment: z.object({
    amount: amountSchema,
    creditorId: z.null().optional(),
    debts: z
      .array(
        z.object({
          debtId: z.number().int().positive("Deuda inválida"),
          amount: amountSchema,
        }),
      )
      .min(1, "Debes incluir al menos una deuda"),
  }),
});

export type PaymentPersonalCreateSchema = z.infer<
  typeof paymentPersonalCreateSchema
>;
