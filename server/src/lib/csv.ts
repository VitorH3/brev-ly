import type { Link } from "../db/schema.js";

function escapeCsvField(value: string) {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function buildLinksCsv(links: Link[], baseUrl: string) {
  const header = [
    "URL original",
    "URL encurtada",
    "Contagem de acessos",
    "Data de criação",
  ].join(",");

  const rows = links.map((link) => {
    const shortUrl = `${baseUrl.replace(/\/$/, "")}/${link.shortCode}`;
    const createdAt = link.createdAt.toISOString();

    return [
      escapeCsvField(link.originalUrl),
      escapeCsvField(shortUrl),
      String(link.accessCount),
      escapeCsvField(createdAt),
    ].join(",");
  });

  return [header, ...rows].join("\n");
}
