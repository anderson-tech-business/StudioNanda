import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ManageBooking } from "./ManageBooking";

export const metadata: Metadata = { title: "Meus horários | Studio Nanda Beauty", robots: { index: false } };

export default function GerenciarPage() {
  return (
    <>
      <SiteHeader showCta={false} />
      <main id="conteudo" tabIndex={-1} className="focus:outline-none mx-auto max-w-2xl px-4 py-10">
        <Suspense fallback={<p className="text-muted">Carregando…</p>}>
          <ManageBooking />
        </Suspense>
      </main>
    </>
  );
}
