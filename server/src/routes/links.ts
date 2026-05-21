import { and, desc, eq, lt, or, sql } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { db } from "../db/index.js";
import { links } from "../db/schema.js";
import { env, isStorageConfigured } from "../env.js";
import { buildLinksCsv } from "../lib/csv.js";
import { createLinkSchema, listLinksQuerySchema } from "../lib/short-code.js";
import { uploadCsvToCdn } from "../lib/storage.js";

function serializeLink(link: typeof links.$inferSelect) {
  return {
    id: link.id,
    originalUrl: link.originalUrl,
    shortCode: link.shortCode,
    shortUrl: `${env.FRONTEND_URL.replace(/\/$/, "")}/${link.shortCode}`,
    accessCount: link.accessCount,
    createdAt: link.createdAt.toISOString(),
  };
}

export async function linksRoutes(app: FastifyInstance) {
  app.post("/links", async (request, reply) => {
    const parsed = createLinkSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.status(400).send({
        message: "Dados inválidos",
        issues: parsed.error.flatten().fieldErrors,
      });
    }

    const { originalUrl, shortCode } = parsed.data;

    try {
      const [created] = await db
        .insert(links)
        .values({ originalUrl, shortCode })
        .onConflictDoNothing({ target: links.shortCode })
        .returning();

      if (!created) {
        return reply.status(409).send({
          message: "Encurtamento já existe",
        });
      }

      return reply.status(201).send(serializeLink(created));
    } catch (error) {
      request.log.error(error);

      return reply.status(500).send({
        message:
          "Erro ao salvar link. Verifique se as migrations foram aplicadas (npm run db:migrate).",
      });
    }
  });

  app.get("/links", async (request, reply) => {
    const parsed = listLinksQuerySchema.safeParse(request.query);

    if (!parsed.success) {
      return reply.status(400).send({
        message: "Parâmetros inválidos",
        issues: parsed.error.flatten().fieldErrors,
      });
    }

    const { limit, cursor } = parsed.data;

    let cursorRow: typeof links.$inferSelect | undefined;

    if (cursor) {
      cursorRow = await db.query.links.findFirst({
        where: eq(links.id, cursor),
      });

      if (!cursorRow) {
        return reply.status(400).send({ message: "Cursor inválido" });
      }
    }

    const rows = await db
      .select()
      .from(links)
      .where(
        cursorRow
          ? or(
              lt(links.createdAt, cursorRow.createdAt),
              and(
                eq(links.createdAt, cursorRow.createdAt),
                lt(links.id, cursorRow.id),
              ),
            )
          : undefined,
      )
      .orderBy(desc(links.createdAt), desc(links.id))
      .limit(limit + 1);

    const hasMore = rows.length > limit;
    const data = hasMore ? rows.slice(0, limit) : rows;
    const nextCursor = hasMore ? data[data.length - 1]?.id : null;

    return reply.send({
      data: data.map(serializeLink),
      nextCursor,
      hasMore,
    });
  });

  app.get("/links/:shortCode", async (request, reply) => {
    const { shortCode } = request.params as { shortCode: string };

    const link = await db.query.links.findFirst({
      where: eq(links.shortCode, shortCode),
    });

    if (!link) {
      return reply.status(404).send({ message: "Link não encontrado" });
    }

    return reply.send(serializeLink(link));
  });

  app.delete("/links/:id", async (request, reply) => {
    const paramsSchema = z.object({ id: z.uuid() });
    const parsed = paramsSchema.safeParse(request.params);

    if (!parsed.success) {
      return reply.status(400).send({ message: "ID inválido" });
    }

    const [deleted] = await db
      .delete(links)
      .where(eq(links.id, parsed.data.id))
      .returning();

    if (!deleted) {
      return reply.status(404).send({ message: "Link não encontrado" });
    }

    return reply.status(204).send();
  });

  app.patch("/links/:id/access", async (request, reply) => {
    const paramsSchema = z.object({ id: z.uuid() });
    const parsed = paramsSchema.safeParse(request.params);

    if (!parsed.success) {
      return reply.status(400).send({ message: "ID inválido" });
    }

    const [updated] = await db
      .update(links)
      .set({ accessCount: sql`${links.accessCount} + 1` })
      .where(eq(links.id, parsed.data.id))
      .returning();

    if (!updated) {
      return reply.status(404).send({ message: "Link não encontrado" });
    }

    return reply.send(serializeLink(updated));
  });

  app.post("/links/export", async (_request, reply) => {
    if (!isStorageConfigured()) {
      return reply.status(503).send({
        message: "Armazenamento CDN não configurado",
      });
    }

    const allLinks = await db
      .select()
      .from(links)
      .orderBy(desc(links.createdAt));

    const csv = buildLinksCsv(allLinks, env.FRONTEND_URL);
    const url = await uploadCsvToCdn(csv);

    return reply.send({ url });
  });
}
