import { Link } from "react-router-dom";
import { Logo } from "../components/Logo";
import { Button } from "../components/Button";

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col items-center justify-center gap-6 px-4 py-12 text-center">
      <Logo />
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-text">Página não encontrada</h1>
        <p className="text-sm text-muted">
          O endereço que você acessou não existe ou o link encurtado não foi
          encontrado.
        </p>
      </div>
      <Link to="/">
        <Button>Voltar para o início</Button>
      </Link>
    </div>
  );
}
