import Link from "next/link";
import { Logo } from "./Logo";

export function SiteHeader({ showCta = true }: { showCta?: boolean }) {
  return (
    <header className="border-b border-line bg-bg/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
        <Logo />
        <nav aria-label="Principal" className="flex items-center gap-1 text-sm">
          <a href="/#horarios" className="btn-ghost btn-sm hidden min-h-11 md:inline-flex">Horários livres</a>
          <a href="/#servicos" className="btn-ghost btn-sm hidden min-h-11 md:inline-flex">Serviços</a>
          <a href="/#localizacao" className="btn-ghost btn-sm hidden min-h-11 lg:inline-flex">Como chegar</a>
          <Link href="/agendar/gerenciar" className="btn-ghost btn-sm min-h-11">Meus horários</Link>
          {showCta && (
            <Link href="/agendar" className="btn-primary btn-sm min-h-11">
              Agendar
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
