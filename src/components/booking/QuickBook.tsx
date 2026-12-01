"use client";

/**
 * "Agende aqui": logo depois do topo, a cliente já vê horários livres REAIS
 * de cada serviço e marca com um toque (o link leva direto para a
 * confirmação). Também deixa claro ONDE se agenda: sempre o mesmo link,
 * divulgado na bio do Instagram, no Google Maps e no QR Code do balcão.
 */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { business, categories, services } from "@/data/demo";
import { nextSlots, proIdsFor, relativeDay } from "@/lib/availability";
import { captureOrigin } from "@/lib/origin";
import { useDemoState } from "@/lib/store";
import { brl, d, fmtShort, shift, todaySP } from "@/lib/time";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Category } from "@/lib/types";

/** Rótulo curto para caber em chips: "Hoje", "Amanhã" ou "qui 03/12" */
function chipDay(date: string) {
  const t = todaySP();
  if (date === t) return "Hoje";
  if (date === shift(t, 1)) return "Amanhã";
  return format(d(date), "EEE dd/MM", { locale: ptBR }).replace(".", "");
}

const channels = [
  { icon: "web", title: "Aqui no site", text: "Botão “Agendar”, em qualquer página" },
  { icon: "insta", title: "Bio do Instagram", text: "O link fixo no perfil e nos stories" },
  { icon: "pin", title: "Google Maps", text: "Botão “Agendar” na ficha do studio" },
  { icon: "qr", title: "QR Code no balcão", text: "Aponte a câmera e já marque a próxima" },
];

export function QuickBook() {
  const state = useDemoState();
  const [cat, setCat] = useState<Category>("unhas");
  useEffect(() => captureOrigin(window.location.search), []);

  const list = useMemo(
    () =>
      services
        .filter((s) => s.category === cat && s.bookable)
        .sort((a, b) => Number(!!b.popular) - Number(!!a.popular))
        .slice(0, 4),
    [cat],
  );
  const slots = useMemo(
    () => (state ? Object.fromEntries(list.map((s) => [s.id, nextSlots(state, s.id, proIdsFor(s.id, "any"), 3, 14)])) : null),
    [state, list],
  );
  const domain = business.site.replace(/^https?:\/\//, "");

  return (
    <section id="horarios" aria-labelledby="t-horarios" className="relative z-10 scroll-mt-10 bg-bg">
      {/* No celular: título → horários → onde agendar. No computador: horários à direita */}
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-20 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-x-10">
        <div>
          <p className="eyebrow text-primary-dark">Agenda aberta</p>
          <h2 id="t-horarios" className="h-section mt-2">
            Escolha um horário <em className="font-medium italic text-primary">livre agora</em>
          </h2>
          <p className="mt-4 max-w-md text-lg text-muted">
            Estes são os próximos horários disponíveis. Toque em um e confirme — sem esperar ninguém responder mensagem.
          </p>
        </div>

        <div className="order-3 lg:order-none lg:col-start-1">
          <div className="rounded-feature border border-line bg-surface p-5">
            <p className="text-sm font-semibold text-ink">Onde agendar?</p>
            <p className="mt-1 text-sm text-muted">
              Sempre no mesmo link: <span className="font-semibold text-primary-dark">{domain}/agendar</span>
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {channels.map((c) => (
                <li key={c.title} className="flex gap-3">
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-dark">
                    <ChannelIcon name={c.icon} />
                  </span>
                  <span className="text-sm">
                    <span className="block font-semibold text-ink">{c.title}</span>
                    <span className="block text-muted">{c.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <Link href="/agendar" data-magnetic className="btn-primary btn-lg mt-8">
            Ver todos os serviços e horários
          </Link>
        </div>

        <div className="card order-2 overflow-hidden shadow-lift lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="border-b border-line px-4 pt-4 sm:px-6">
            <p className="text-sm font-semibold text-ink">Próximos horários livres</p>
            <div className="-mx-4 mt-3 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:px-6" role="group" aria-label="Categorias">
              <div className="flex w-max gap-1">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={cat === c.id}
                    onClick={() => setCat(c.id)}
                    className={`min-h-11 border-b-2 px-3 text-sm font-semibold transition-colors ${
                      cat === c.id ? "border-primary-dark text-primary-dark" : "border-transparent text-muted hover:text-ink"
                    }`}
                  >
                    {c.short}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <ul aria-label={`Serviços de ${categories.find((c) => c.id === cat)!.title.toLowerCase()}`} aria-live="polite" className="divide-y divide-line">
            {list.map((s) => (
              <li key={s.id} className="px-4 py-4 sm:px-6">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-semibold text-ink">
                    {s.name}
                    {s.popular && <span className="chip ml-2 bg-primary-soft align-middle text-2xs text-primary-dark">Mais pedido</span>}
                  </p>
                  <p className="shrink-0 text-sm text-muted">
                    {s.durationMin} min · <span className="font-semibold text-primary-dark">{brl(s.price)}</span>
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {!slots ? (
                    [0, 1, 2].map((i) => <span key={i} aria-hidden="true" className="h-11 w-28 animate-pulse rounded-xl bg-sunken" />)
                  ) : slots[s.id].length ? (
                    <>
                      {slots[s.id].map((x) => (
                        <Link
                          key={x.date + x.time}
                          href={`/agendar?servico=${s.id}&data=${x.date}&hora=${x.time}`}
                          className="flex min-h-11 items-center rounded-xl border border-field bg-white px-3 text-sm font-semibold text-ink transition-colors hover:border-primary-dark hover:bg-primary-soft"
                          aria-label={`Agendar ${s.name}: ${relativeDay(x.date, fmtShort)} às ${x.time}`}
                        >
                          <span className="font-normal capitalize text-muted">{chipDay(x.date)}</span>
                          <span className="ml-1.5 tabular-nums">{x.time}</span>
                        </Link>
                      ))}
                      <Link href={`/agendar?servico=${s.id}`} className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-primary-dark hover:bg-primary-soft">
                        Outros →
                      </Link>
                    </>
                  ) : (
                    <Link href={`/agendar?servico=${s.id}`} className="text-sm font-semibold text-primary-dark underline underline-offset-2">
                      Ver datas disponíveis
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <p className="border-t border-line bg-sunken/60 px-4 py-3 text-xs text-muted sm:px-6">
            Agenda de demonstração, atualizada em tempo real neste navegador.
          </p>
        </div>
      </div>
    </section>
  );
}

function ChannelIcon({ name }: { name: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" {...p}>
      {name === "web" && (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17" />
        </>
      )}
      {name === "insta" && (
        <>
          <rect x="4" y="4" width="16" height="16" rx="4.5" />
          <circle cx="12" cy="12" r="3.6" />
          <circle cx="16.8" cy="7.2" r="0.6" fill="currentColor" />
        </>
      )}
      {name === "pin" && (
        <>
          <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
          <circle cx="12" cy="10" r="2.4" />
        </>
      )}
      {name === "qr" && (
        <>
          <rect x="4" y="4" width="6" height="6" rx="1" />
          <rect x="14" y="4" width="6" height="6" rx="1" />
          <rect x="4" y="14" width="6" height="6" rx="1" />
          <path d="M14 14h2v2M20 14v.01M18 18h2v2M14 20h2" />
        </>
      )}
    </svg>
  );
}
