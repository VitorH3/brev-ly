import axios from "axios";
import { env } from "./env";

export const api = axios.create({
  baseURL: env.BACKEND_URL,
});

export type Link = {
  id: string;
  originalUrl: string;
  shortCode: string;
  shortUrl: string;
  accessCount: number;
  createdAt: string;
};

export type LinksListResponse = {
  data: Link[];
  nextCursor: string | null;
  hasMore: boolean;
};

export async function createLink(payload: {
  originalUrl: string;
  shortCode: string;
}) {
  const { data } = await api.post<Link>("/links", payload);
  return data;
}

export async function listLinks(params?: {
  limit?: number;
  cursor?: string;
}) {
  const { data } = await api.get<LinksListResponse>("/links", { params });
  return data;
}

export async function getLinkByShortCode(shortCode: string) {
  const { data } = await api.get<Link>(`/links/${shortCode}`);
  return data;
}

export async function deleteLink(id: string) {
  await api.delete(`/links/${id}`);
}

export async function incrementAccess(id: string) {
  const { data } = await api.patch<Link>(`/links/${id}/access`);
  return data;
}

export async function exportLinksCsv() {
  const { data } = await api.post<{ url: string }>("/links/export");
  return data.url;
}
