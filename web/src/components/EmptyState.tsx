import { Link2 } from "lucide-react";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border px-6 py-12 text-center">
      <Link2 className="h-10 w-10 text-subtle" aria-hidden />
      <p className="text-sm text-muted">
        Ainda não existem links cadastrados.
      </p>
      <p className="text-xs text-subtle">
        Cadastre seu primeiro link no formulário acima.
      </p>
    </div>
  );
}
