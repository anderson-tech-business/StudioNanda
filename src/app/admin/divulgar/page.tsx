"use client";

/**
 * Divulgar o link de agendamento: para a cliente SABER ONDE AGENDAR.
 * Um único link, com um marcador por canal (?origem=...), para o
 * dashboard mostrar de onde vêm os agendamentos:
 *  - Bio do Instagram e stories ......... ?origem=instagram
 *  - Ficha do Google Maps (botão Agendar)  ?origem=google
 *  - QR Code impresso no balcão/espelho .. ?origem=qrcode
 */
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { business, hoursShort } from "@/data/demo";
import type { Origin } from "@/lib/types";

type Channel = { origin: Origin; title: string; where: string; text: string };

const channels: Channel[] = [
  {
    origin: "instagram",
    title: "Bio do Instagram",
    where: "Editar perfil → Links → Adicionar link externo. Use também no adesivo “Link” dos stories.",
    text: `💅 Unhas · Sobrancelhas · Cílios\n📍 Itaquera – SP\n📅 Agende sozinha, em 1 minuto 👇`,
  },
  {
    origin: "google",
    title: "Google Maps",
    where: "Perfil da Empresa no Google → Editar perfil → Links de reserva / Agendamentos.",
    text: `Agende online: escolha o serviço e o horário livre, e o lembrete vai direto para o calendário do seu celular.`,
  },
  {
    origin: "qrcode",
    title: "QR Code no studio",
    where: "Imprima o cartaz abaixo e deixe no balcão, no espelho e na porta.",
    text: `Aponte a câmera e marque seu próximo horário.`,
  },
];

export default function DivulgarPage() {
  const [origin, setOrigin] = useState("");
  const [qr, setQr] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState("");

  useEffect(() => setOrigin(window.location.origin), []);
  const linkFor = (o?: Origin) => `${origin}${business.bookingPath}${o ? `?origem=${o}` : ""}`;

  useEffect(() => {
    if (!origin) return;
    Promise.all(
      channels.map(async (c) => [c.origin, await QRCode.toDataURL(linkFor(c.origin), { width: 640, margin: 1, color: { dark: "#29221F", light: "#FFFFFF" } })] as const),
    ).then((rows) => setQr(Object.fromEntries(rows)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [origin]);

  async function copy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* sem permissão: o texto continua selecionável na tela */
    }
    setCopied(key);
    setTimeout(() => setCopied(""), 2000);
  }

  return (
    <div>
      <div className="print:hidden">
        <h1 className="font-serif text-3xl font-semibold text-primary-dark">Divulgar o link de agendamento</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          A cliente só agenda se souber onde. Use <strong>um link só</strong> em todos os lugares — cada canal leva um marcador e o
          dashboard mostra qual traz mais agendamentos.
        </p>

        <div className="card mt-6 flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted">Link de agendamento</p>
            <p className="truncate font-semibold text-ink">{origin ? linkFor() : "…"}</p>
            <p className="mt-1 text-xs text-muted">Na versão final: {business.site.replace(/^https?:\/\//, "")}{business.bookingPath}</p>
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn-primary btn-sm min-h-11" onClick={() => copy(linkFor(), "main")}>
              {copied === "main" ? "Copiado ✓" : "Copiar link"}
            </button>
            <a href={business.bookingPath} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm min-h-11">
              Abrir
            </a>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {channels.map((c) => (
            <section key={c.origin} className="card flex flex-col p-5" aria-labelledby={`t-${c.origin}`}>
              <h2 id={`t-${c.origin}`} className="font-semibold text-ink">{c.title}</h2>
              <p className="mt-1 text-xs text-muted">{c.where}</p>
              <div className="mt-4 flex items-center gap-3 rounded-xl bg-sunken p-3">
                {qr[c.origin] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qr[c.origin]} alt={`QR Code para ${c.title}`} className="h-20 w-20 rounded bg-white" />
                ) : (
                  <span aria-hidden="true" className="h-20 w-20 animate-pulse rounded bg-white" />
                )}
                <p className="min-w-0 break-all text-xs text-ink">{origin ? linkFor(c.origin) : "…"}</p>
              </div>
              <p className="mt-4 text-xs font-medium text-muted">Texto sugerido</p>
              <p className="mt-1 flex-1 whitespace-pre-line rounded-xl border border-line p-3 text-sm text-ink">{c.text}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="btn-primary btn-sm min-h-11" onClick={() => copy(linkFor(c.origin), c.origin)}>
                  {copied === c.origin ? "Copiado ✓" : "Copiar link"}
                </button>
                <button type="button" className="btn-outline btn-sm min-h-11" onClick={() => copy(`${c.text}\n${linkFor(c.origin)}`, `${c.origin}-t`)}>
                  {copied === `${c.origin}-t` ? "Copiado ✓" : "Copiar texto + link"}
                </button>
                {qr[c.origin] && (
                  <a href={qr[c.origin]} download={`qrcode-${c.origin}-studio-nanda.png`} className="btn-ghost btn-sm min-h-11">
                    Baixar QR
                  </a>
                )}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-primary-dark">Cartaz para o balcão</h2>
            <p className="text-sm text-muted">Tamanho A4. Imprima ou salve em PDF.</p>
          </div>
          <button type="button" className="btn-primary min-h-11" onClick={() => window.print()}>
            Imprimir cartaz
          </button>
        </div>
      </div>

      {/* Cartaz (é a única coisa que sai na impressão) */}
      <div className="mx-auto mt-4 max-w-[560px] print:mt-0 print:max-w-none">
        <div className="flex aspect-[1/1.414] flex-col items-center justify-between rounded-feature border border-line bg-white p-10 text-center print:rounded-none print:border-0">
          <div>
            <p className="font-serif text-5xl font-semibold italic text-primary-dark">Nanda</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.4em] text-gold">Beauty</p>
          </div>
          <div>
            <p className="font-serif text-4xl font-semibold leading-tight text-ink">Agende seu próximo horário</p>
            <p className="mt-3 text-muted">Aponte a câmera do celular para o código</p>
          </div>
          {qr.qrcode ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qr.qrcode} alt="QR Code do link de agendamento" className="w-56 max-w-full" />
          ) : (
            <span aria-hidden="true" className="h-56 w-56 animate-pulse rounded bg-sunken" />
          )}
          <ol className="grid w-full grid-cols-3 gap-3 text-sm text-ink">
            {["Escolha o serviço", "Toque no horário livre", "Salve o lembrete no celular"].map((t, i) => (
              <li key={t} className="flex flex-col items-center gap-1">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-dark font-semibold text-white">{i + 1}</span>
                {t}
              </li>
            ))}
          </ol>
          <p className="text-xs text-muted">
            {business.street} · {business.neighborhood} · {hoursShort}
          </p>
        </div>
      </div>
    </div>
  );
}
