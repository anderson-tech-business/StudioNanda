import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { Confirmation } from "./Confirmation";

export const metadata: Metadata = { title: "Horário confirmado | Studio Nanda Beauty" };

export default function ConfirmadoPage() {
  return (
    <>
      <SiteHeader showCta={false} />
      <main id="conteudo" tabIndex={-1} className="focus:outline-none mx-auto max-w-6xl px-4 py-10">
        <Suspense fallback={<p className="text-muted">Carregando…</p>}>
          <Confirmation />
        </Suspense>
      </main>
    </>
  );
}
