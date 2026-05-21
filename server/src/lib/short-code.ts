import { z } from "zod";

/** Slug alfanumérico com hífen e underscore (padrão brev.ly) */
export const SHORT_CODE_REGEX = /^[a-zA-Z0-9_-]+$/;

export const shortCodeSchema = z
  .string()
  .min(1, "Encurtamento é obrigatório")
  .max(32, "Encurtamento deve ter no máximo 32 caracteres")
  .regex(
    SHORT_CODE_REGEX,
    "Encurtamento inválido. Use apenas letras, números, hífen e underscore",
  );

export const createLinkSchema = z.object({
  originalUrl: z.url("URL original inválida"),
  shortCode: shortCodeSchema,
});

export const listLinksQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().uuid().optional(),
});
