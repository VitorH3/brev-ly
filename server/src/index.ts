import cors from "@fastify/cors";
import Fastify from "fastify";
import { env } from "./env.js";
import { linksRoutes } from "./routes/links.js";

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: env.FRONTEND_URL,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
});

await app.register(linksRoutes);

app.get("/health", async () => ({ status: "ok" }));

try {
  await app.listen({ port: env.PORT, host: "0.0.0.0" });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
