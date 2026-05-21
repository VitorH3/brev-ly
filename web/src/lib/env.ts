import { z } from "zod";

const envSchema = z.object({
  VITE_FRONTEND_URL: z.string().url().default("http://localhost:5173"),
  VITE_BACKEND_URL: z.string().url().default("http://localhost:3333"),
});

const parsedEnv = envSchema.safeParse(import.meta.env);

if (!parsedEnv.success) {
  console.error(
    " Erro nas variáveis de ambiente do Front-end:",
    parsedEnv.error.flatten().fieldErrors
  );
  throw new Error("Variáveis de ambiente inválidas.");
}

export const env = {
  FRONTEND_URL: parsedEnv.data.VITE_FRONTEND_URL,
  BACKEND_URL: parsedEnv.data.VITE_BACKEND_URL,
};

export function shortUrlPrefix(): string {
  try {
    const url = new URL(env.FRONTEND_URL);
    return `${url.host}/`;
  } catch {
    return "brev.ly/";
  }
}