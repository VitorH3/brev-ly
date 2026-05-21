import { LinkForm } from "../components/LinkForm";
import { LinksTable } from "../components/LinksTable";
import { Logo } from "../components/Logo";

export function HomePage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <header>
        <Logo />
      </header>

      <main className="flex flex-col gap-8">
        <LinkForm />
        <LinksTable />
      </main>
    </div>
  );
}
