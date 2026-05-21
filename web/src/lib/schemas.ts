import { z } from "zod";

export const SHORT_CODE_REGEX = /^[a-zA-Z0-9_-]+$/;

export const createLinkFormSchema = z.object({
  originalUrl: z.url("Informe uma URL válida"),
  shortCode: z
    .string()
    .min(1, "Informe o encurtamento")
    .max(32, "Máximo de 32 caracteres")
    .regex(
      SHORT_CODE_REGEX,
      "Use apenas letras, números, hífen e underscore",
    ),
});

export type CreateLinkForm = z.infer<typeof createLinkFormSchema>;
