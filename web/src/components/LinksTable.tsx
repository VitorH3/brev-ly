import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Download, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  deleteLink,
  exportLinksCsv,
  listLinks,
  type Link,
} from "../lib/api";
import { Button } from "./Button";
import { EmptyState } from "./EmptyState";
import { Spinner } from "./Spinner";

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

function LinkRow({
  link,
  onDelete,
  deleting,
}: {
  link: Link;
  onDelete: (id: string) => void;
  deleting: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(link.shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <tr className="border-b border-border last:border-0">
      <td className="px-3 py-4 text-sm font-semibold text-primary">
        /{link.shortCode}
      </td>
      <td className="max-w-[12rem] truncate px-3 py-4 text-sm text-muted sm:max-w-xs">
        {link.originalUrl}
      </td>
      <td className="px-3 py-4 text-center text-sm text-muted">
        {link.accessCount}
      </td>
      <td className="hidden px-3 py-4 text-sm text-subtle md:table-cell">
        {formatDate(link.createdAt)}
      </td>
      <td className="px-3 py-4">
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="rounded p-1 text-subtle transition hover:text-text"
            title="Copiar link"
            aria-label="Copiar link encurtado"
          >
            <Copy className="h-4 w-4" />
          </button>
          {copied && (
            <span className="sr-only" aria-live="polite">
              Copiado
            </span>
          )}
          <button
            type="button"
            onClick={() => onDelete(link.id)}
            disabled={deleting}
            className="rounded p-1 text-danger transition hover:bg-danger/10 disabled:opacity-50"
            title="Excluir"
            aria-label="Excluir link"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}

function MobileLinkCard({
  link,
  onDelete,
  deleting,
}: {
  link: Link;
  onDelete: (id: string) => void;
  deleting: boolean;
}) {
  return (
    <article className="rounded-lg border border-border bg-surface p-4">
      <p className="text-sm font-semibold text-primary">/{link.shortCode}</p>
      <p className="mt-2 truncate text-sm text-muted">{link.originalUrl}</p>
      <div className="mt-3 flex items-center justify-between text-xs text-subtle">
        <span>{link.accessCount} acessos</span>
        <span>{formatDate(link.createdAt)}</span>
      </div>
      <div className="mt-3 flex justify-end">
        <Button
          variant="danger"
          className="text-xs"
          disabled={deleting}
          onClick={() => onDelete(link.id)}
        >
          <Trash2 className="h-4 w-4" />
          Excluir
        </Button>
      </div>
    </article>
  );
}

export function LinksTable() {
  const queryClient = useQueryClient();
  const [exporting, setExporting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["links"],
    queryFn: () => listLinks({ limit: 50 }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteLink,
    onMutate: (id) => setDeletingId(id),
    onSettled: () => setDeletingId(null),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["links"] });
    },
  });

  const links = data?.data ?? [];

  async function handleExport() {
    try {
      setExporting(true);
      const url = await exportLinksCsv();
      window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      alert("Não foi possível exportar o CSV. Verifique a configuração da CDN.");
    } finally {
      setExporting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-danger/30 bg-danger/5 p-6 text-center">
        <p className="text-sm text-danger">Erro ao carregar links.</p>
        <Button variant="ghost" className="mt-3" onClick={() => refetch()}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <section>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-bold text-text">Meus links</h2>
        {links.length > 0 && (
          <Button
            variant="ghost"
            className="border border-border"
            loading={exporting}
            disabled={exporting}
            onClick={handleExport}
          >
            <Download className="h-4 w-4" />
            Baixar CSV
          </Button>
        )}
      </div>

      {links.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-lg border border-border md:block">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border text-xs uppercase tracking-wide text-subtle">
                  <th className="px-3 py-3 font-semibold">Link encurtado</th>
                  <th className="px-3 py-3 font-semibold">Link original</th>
                  <th className="px-3 py-3 text-center font-semibold">Acessos</th>
                  <th className="px-3 py-3 font-semibold">Data</th>
                  <th className="px-3 py-3 text-right font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {links.map((link) => (
                  <LinkRow
                    key={link.id}
                    link={link}
                    deleting={deletingId === link.id}
                    onDelete={(id) => deleteMutation.mutate(id)}
                  />
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {links.map((link) => (
              <MobileLinkCard
                key={link.id}
                link={link}
                deleting={deletingId === link.id}
                onDelete={(id) => deleteMutation.mutate(id)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
