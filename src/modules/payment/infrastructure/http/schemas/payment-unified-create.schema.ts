import { z } from "zod";

const amountSchema = z
  .string()
  .regex(/^\d{1,10}(\.\d{1,2})?$/, "Monto inválido, máximo 2 decimales")
  .refine((value) => Number(value) > 0, "El monto debe ser mayor a 0");

export const paymentUnifiedCreateSchema = z.object({
  payment: z.object({
    amount: amountSchema,
    creditorId: z.string().min(1, "El acreedor es obligatorio"),
  }),
});

export type PaymentUnifiedCreateSchema = z.infer<
  typeof paymentUnifiedCreateSchema
>;
