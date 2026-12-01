"use client";

/**
 * Agendamento em 3 passos: Serviço → Horário → Confirmar.
 *
 * Decisões de UX (ver README):
 * - Cada serviço já mostra o PRÓXIMO HORÁRIO LIVRE: a cliente sabe na hora
 *   se dá para ir hoje/amanhã, antes de qualquer clique.
 * - Profissional não é um passo: é um filtro opcional ("Sem preferência").
 * - Ao abrir o passo de horário, o primeiro dia com vaga já vem aberto, os
 *   horários vêm agrupados em manhã/tarde/noite e tocar num horário avança.
 * - Resumo sempre visível (lateral no computador, barra fixa no celular),
 *   com "Alterar" em cada item.
 * - Dados lembrados neste aparelho (opcional): na volta, é só confirmar.
 * - Links diretos funcionam: ?servico=, ?categoria=, ?pro=, ?data=&hora=.
 */
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { MonthCalendar } from "@/components/MonthCalendar";
import { business, categories, professionals, services } from "@/data/demo";
import { daysOverview, groupByPeriod, nextSlots, proIdsFor, relativeDay } from "@/lib/availability";
import { loadClient, saveClient, type SavedClient } from "@/lib/client";
import { captureOrigin, currentOrigin } from "@/lib/origin";
import { bookingRange, freeSlots, proById, prosForService, serviceById } from "@/lib/slots";
import { addAppointment, upsertPatient, useDemoState } from "@/lib/store";
import { brl, d, fmtLong, fmtShort, todaySP } from "@/lib/time";
import type { Category, DemoState, Service } from "@/lib/types";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const STEPS = ["Serviço", "Horário", "Confirmar"] as const;

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const phoneDigits = (v: string) => v.replace(/\D/g, "");
const phoneOk = (v: string) => {
  const dg = phoneDigits(v);
  if (dg.length === 11) return /^[1-9][1-9]9\d{8}$/.test(dg);
  if (dg.length === 10) return /^[1-9][1-9][2-5]\d{7}$/.test(dg);
  return false;
};
export function maskPhone(v: string) {
  const dg = phoneDigits(v).slice(0, 11);
  if (dg.length <= 2) return dg.length ? `(${dg}` : "";
  if (dg.length <= 6) return `(${dg.slice(0, 2)}) ${dg.slice(2)}`;
  if (dg.length <= 10) return `(${dg.slice(0, 2)}) ${dg.slice(2, 6)}-${dg.slice(6)}`;
  return `(${dg.slice(0, 2)}) ${dg.slice(2, 7)}-${dg.slice(7)}`;
}
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const initials = (name: string) => name.split(" ").slice(0, 2).map((w) => w[0]).join("");

type Filter = "populares" | Category;

export function BookingFlow() {
  const router = useRouter();
  const params = useSearchParams();
  const state = useDemoState();
  const [step, setStep] = useState(0);
  const [filter, setFilter] = useState<Filter>("populares");
  const [query, setQuery] = useState("");
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [proChoice, setProChoice] = useState<string>("any");
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [showMonth, setShowMonth] = useState(false);
  const [month, setMonth] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", notes: "" });
  const [remember, setRemember] = useState(true);
  const [saved, setSaved] = useState<SavedClient | null>(null);
  const [showNotes, setShowNotes] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Dados lembrados + origem do link (bio do Instagram, QR Code, Google)
  useEffect(() => {
    captureOrigin(window.location.search);
    setMonth(todaySP());
    const c = loadClient();
    if (c) {
      setSaved(c);
      setForm((f) => ({ ...f, name: c.name, phone: c.phone, email: c.email }));
    }
  }, []);

  // Links diretos pulam as etapas já respondidas
  useEffect(() => {
    if (!state) return;
    const pre = services.find((s) => s.id === params.get("servico") && s.bookable);
    const pro = params.get("pro");
    const cat = params.get("categoria") as Category | null;
    if (cat && categories.some((c) => c.id === cat)) setFilter(cat);
    if (!pre) {
      // ?pro=nanda: já deixa a profissional escolhida
      if (pro && professionals.some((p) => p.id === pro)) setProChoice(pro);
      return;
    }
    setFilter(pre.category);
    setServiceId(pre.id);
    const choice = pro && prosForService(pre.id).some((p) => p.id === pro) ? pro : "any";
    setProChoice(choice);
    const dd = params.get("data");
    const hh = params.get("hora");
    if (dd && hh && freeSlots(state, pre.id, dd, proIdsFor(pre.id, choice)).some((s) => s.time === hh)) {
      setDate(dd);
      setTime(hh);
      setStep(2);
    } else {
      setStep(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!state]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [step]);

  const service = serviceId ? serviceById(serviceId) : null;
  const proIds = serviceId ? proIdsFor(serviceId, proChoice) : [];
  const range = useMemo(() => (month ? bookingRange() : null), [month]);
  const days = useMemo(
    () => (state && serviceId ? daysOverview(state, serviceId, proIds, 21) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state, serviceId, proChoice],
  );
  const slots = state && serviceId && date ? freeSlots(state, serviceId, date, proIds) : [];

  // Ao abrir o passo de horário, já mostra o primeiro dia com vaga
  useEffect(() => {
    if (step !== 1 || !state || !serviceId) return;
    if (date && freeSlots(state, serviceId, date, proIds).length) return;
    const first = nextSlots(state, serviceId, proIds, 1, 60)[0];
    setDate(first?.date ?? null);
    if (first) setMonth(first.date);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, serviceId, proChoice, !!state]);

  function go(n: number) {
    setErrors({});
    setStep(n);
  }

  function pickService(s: Service) {
    if (serviceId !== s.id) {
      setDate(null);
      setTime(null);
      if (!prosForService(s.id).some((p) => p.id === proChoice)) setProChoice("any");
    }
    setServiceId(s.id);
    go(1);
  }

  function pickTime(dd: string, t: string) {
    setDate(dd);
    setTime(t);
    // Pequena pausa para a cliente ver o horário marcado antes de avançar
    window.setTimeout(() => go(2), 160);
  }

  function validate() {
    const e: Record<string, string> = {};
    if (form.name.trim().split(/\s+/).length < 2) e.name = "Informe nome e sobrenome.";
    if (!phoneOk(form.phone)) e.phone = "Informe um celular com DDD, ex.: (11) 91234-5678.";
    if (form.email.trim() && !emailOk(form.email)) e.email = "Confira o e-mail ou deixe em branco.";
    return e;
  }

  function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`f-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    if (!state || !serviceId || !date || !time) return;
    const slot = freeSlots(state, serviceId, date, proIds).find((s) => s.time === time);
    if (!slot) {
      setErrors({ time: "Esse horário acabou de ser ocupado. Escolha outro, por favor." });
      setTime(null);
      go(1);
      return;
    }
    setSubmitting(true);
    const data = { name: form.name.trim(), email: form.email.trim(), phone: maskPhone(form.phone) };
    saveClient(remember ? data : null);
    const patient = upsertPatient({ ...data, birthDate: "" });
    const appt = addAppointment({
      patientId: patient.id,
      serviceId,
      professionalId: slot.proIds[0],
      date,
      start: time,
      status: "confirmado",
      origin: currentOrigin(),
      notes: form.notes.trim() || undefined,
    });
    router.push(`/agendar/confirmado?id=${encodeURIComponent(appt.id)}`);
  }

  const assignedPro =
    proChoice !== "any" ? proById(proChoice) : time && date && state && serviceId
      ? (() => {
          const s = freeSlots(state, serviceId, date, proIds).find((x) => x.time === time);
          return s ? proById(s.proIds[0]) : null;
        })()
      : null;

  const summary = {
    service,
    pro: assignedPro ? assignedPro.name : proChoice === "any" ? "Sem preferência" : null,
    when: date && time ? `${cap(fmtLong(date).split(" de 20")[0])} às ${time}` : null,
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-40 pt-6 lg:pb-16">
      <Stepper step={step} canGo={(i) => i < step} onGo={go} />

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div key={step} className="min-w-0 animate-stepin">
          {/* ---------------- Passo 1: serviço ---------------- */}
          {step === 0 && (
            <section aria-labelledby="h-step">
              <h1 id="h-step" ref={headingRef} tabIndex={-1} className="font-serif text-3xl font-semibold text-primary-dark outline-none sm:text-4xl">
                O que você quer fazer?
              </h1>
              <p className="mt-2 text-muted">Cada serviço já mostra o próximo horário livre.</p>

              <div className="mt-5">
                <label htmlFor="f-busca" className="sr-only">Buscar serviço</label>
                <div className="relative">
                  <SearchIcon />
                  <input
                    id="f-busca"
                    type="search"
                    className="input min-h-12 rounded-full pl-11 text-base"
                    placeholder="Buscar: gel, cílios, sobrancelha…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    autoComplete="off"
                  />
                </div>
              </div>

              {!query && (
                <div className="-mx-4 mt-4 overflow-x-auto px-4 [scrollbar-width:none]" role="group" aria-label="Categorias">
                  <div className="flex w-max gap-2">
                    {([{ id: "populares", short: "Mais pedidos" }, ...categories] as { id: Filter; short: string }[]).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={filter === c.id}
                        onClick={() => setFilter(c.id)}
                        className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors ${
                          filter === c.id ? "border-primary-dark bg-primary-dark text-white" : "border-field bg-white text-ink hover:border-primary-dark"
                        }`}
                      >
                        {c.id === "populares" && <span aria-hidden="true" className="mr-1">★</span>}
                        {c.id === "populares" ? c.short : categories.find((x) => x.id === c.id)!.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <ServiceList
                state={state}
                list={services.filter(
                  (s) =>
                    s.bookable &&
                    (query
                      ? norm(`${s.name} ${s.description} ${categories.find((c) => c.id === s.category)?.title}`).includes(norm(query.trim()))
                      : filter === "populares"
                        ? s.popular
                        : s.category === filter),
                )}
                selected={serviceId}
                onPick={pickService}
              />
              {query && (
                <button type="button" className="btn-ghost btn-sm mt-3" onClick={() => setQuery("")}>
                  Limpar busca e ver categorias
                </button>
              )}
            </section>
          )}

          {/* ---------------- Passo 2: horário ---------------- */}
          {step === 1 && service && (
            <section aria-labelledby="h-step">
              <h1 id="h-step" ref={headingRef} tabIndex={-1} className="font-serif text-3xl font-semibold text-primary-dark outline-none sm:text-4xl">
                Escolha o horário
              </h1>
              <p className="mt-2 text-muted">
                {service.name} · {service.durationMin} min · {brl(service.price)}
              </p>
              {errors.time && <p role="alert" className="mt-3 rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">{errors.time}</p>}

              {/* Profissional: filtro opcional */}
              {prosForService(service.id).length > 1 && (
                <fieldset className="mt-6">
                  <legend className="text-sm font-semibold text-ink">Com quem?</legend>
                  <div className="-mx-4 mt-2 overflow-x-auto px-4 [scrollbar-width:none]">
                    <div className="flex w-max gap-2">
                      {[{ id: "any", name: "Sem preferência" }, ...prosForService(service.id)].map((p) => {
                        const on = proChoice === p.id;
                        const pro = p.id === "any" ? null : proById(p.id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            aria-pressed={on}
                            onClick={() => {
                              setProChoice(p.id);
                              setTime(null);
                            }}
                            className={`flex min-h-12 items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-4 text-sm font-semibold transition-colors ${
                              on ? "border-primary-dark bg-primary-soft text-primary-dark ring-1 ring-primary-dark" : "border-field bg-white text-ink hover:border-primary-dark"
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className="flex h-9 w-9 items-center justify-center rounded-full font-serif text-sm text-white"
                              style={{ background: pro ? pro.color : "rgb(var(--color-primary))" }}
                            >
                              {pro ? initials(pro.name) : "✦"}
                            </span>
                            {p.name.split(" ")[0]}
                            {p.id === "any" && <span className="font-normal text-muted"> · mais horários</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </fieldset>
              )}

              {!state || !range ? (
                <p role="status" className="mt-6 text-muted">Carregando agenda…</p>
              ) : (
                <>
                  {/* Faixa de dias */}
                  <div className="mt-6 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-ink">Dia</h2>
                    <button type="button" className="btn-ghost btn-sm min-h-11" aria-expanded={showMonth} onClick={() => setShowMonth((v) => !v)}>
                      <CalendarIcon /> {showMonth ? "Fechar calendário" : "Ver mês inteiro"}
                    </button>
                  </div>
                  {showMonth ? (
                    <div className="mt-2 max-w-md">
                      <MonthCalendar
                        month={month}
                        onMonthChange={setMonth}
                        selected={date ?? undefined}
                        onSelect={(dd) => {
                          setDate(dd);
                          setTime(null);
                          setShowMonth(false);
                        }}
                        isEnabled={(day) => day >= range.first && day <= range.last && freeSlots(state, service.id, day, proIds).length > 0}
                        minMonth={range.first}
                        maxMonth={range.last}
                      />
                    </div>
                  ) : (
                    <DayStrip days={days} selected={date} onSelect={(dd) => { setDate(dd); setTime(null); }} />
                  )}

                  {/* Horários */}
                  <div className="mt-6" aria-live="polite">
                    {date ? (
                      <>
                        <h2 className="text-sm font-semibold text-ink">
                          Horários de {relativeDay(date, fmtShort).toLowerCase() === "hoje" ? "hoje" : relativeDay(date, fmtShort).toLowerCase() === "amanhã" ? "amanhã" : cap(fmtLong(date).split(" de 20")[0])}
                        </h2>
                        {slots.length === 0 ? (
                          <p className="mt-3 rounded-xl bg-sunken px-4 py-3 text-sm text-muted">Sem horários neste dia. Escolha outro dia acima.</p>
                        ) : (
                          groupByPeriod(slots).map((g) => (
                            <div key={g.label} className="mt-4">
                              <p className="text-xs font-semibold uppercase tracking-wider text-muted">{g.label}</p>
                              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5" role="group" aria-label={`Horários da ${g.label.toLowerCase()}`}>
                                {g.items.map((s) => (
                                  <button
                                    key={s.time}
                                    type="button"
                                    aria-pressed={time === s.time}
                                    onClick={() => pickTime(date, s.time)}
                                    className={`min-h-12 rounded-xl border text-base font-semibold tabular-nums transition-colors ${
                                      time === s.time ? "border-primary-dark bg-primary-dark text-white" : "border-field bg-white text-ink hover:border-primary-dark hover:bg-primary-soft"
                                    }`}
                                  >
                                    {s.time}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))
                        )}
                      </>
                    ) : (
                      <p className="rounded-xl bg-sunken px-4 py-3 text-sm text-muted">
                        Nenhum horário livre nos próximos dias com essa escolha. Tente “Sem preferência” ou ligue para {business.phone}.
                      </p>
                    )}
                  </div>
                </>
              )}

              <button type="button" className="btn-ghost mt-8" onClick={() => go(0)}>
                ← Trocar serviço
              </button>
            </section>
          )}

          {/* ---------------- Passo 3: confirmar ---------------- */}
          {step === 2 && service && date && time && (
            <form id="booking-form" onSubmit={submit} noValidate aria-labelledby="h-step">
              <h1 id="h-step" ref={headingRef} tabIndex={-1} className="font-serif text-3xl font-semibold text-primary-dark outline-none sm:text-4xl">
                {saved ? `Quase lá, ${saved.name.split(" ")[0]}!` : "Quase lá!"}
              </h1>
              <p className="mt-2 text-muted">Confira e confirme. Leva 10 segundos.</p>

              {/* Revisão com "Alterar" — no celular, já que o resumo lateral fica escondido */}
              <dl className="card mt-6 divide-y divide-line lg:hidden">
                <ReviewRow label="Serviço" value={`${service.name} · ${brl(service.price)}`} onEdit={() => go(0)} />
                <ReviewRow label="Quando" value={summary.when!} hint={summary.pro ?? undefined} onEdit={() => go(1)} />
              </dl>

              {saved ? (
                <div className="card mt-6 flex items-center justify-between gap-4 p-4">
                  <div>
                    <p className="font-semibold text-ink">{saved.name}</p>
                    <p className="text-sm text-muted">{saved.phone}{saved.email ? ` · ${saved.email}` : ""}</p>
                  </div>
                  <button
                    type="button"
                    className="btn-ghost btn-sm min-h-11"
                    onClick={() => {
                      setSaved(null);
                      setForm({ name: "", email: "", phone: "", notes: form.notes });
                      saveClient(null);
                      setTimeout(() => document.getElementById("f-name")?.focus(), 30);
                    }}
                  >
                    Não sou eu
                  </button>
                </div>
              ) : (
                <div className="mt-6 grid gap-4">
                  <Field id="name" label="Nome e sobrenome" error={errors.name}>
                    <input id="f-name" className="input min-h-12 text-base" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={!!errors.name} aria-describedby={errors.name ? "e-name" : undefined} required />
                  </Field>
                  <Field id="phone" label="Celular" hint="Só para o studio falar com você se precisar. Nada de mensagens automáticas." error={errors.phone}>
                    <input id="f-phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(11) 91234-5678" className="input min-h-12 text-base" value={form.phone} onChange={(e) => setForm({ ...form, phone: maskPhone(e.target.value) })} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "e-phone" : "h-phone"} required />
                  </Field>
                  <Field id="email" label="E-mail (opcional)" error={errors.email}>
                    <input id="f-email" type="email" inputMode="email" autoComplete="email" className="input min-h-12 text-base" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-invalid={!!errors.email} aria-describedby={errors.email ? "e-email" : undefined} />
                  </Field>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-ink">
                    <input type="checkbox" className="h-5 w-5 accent-[rgb(var(--color-primary-dark))]" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                    Lembrar meus dados neste celular para a próxima vez
                  </label>
                </div>
              )}

              {showNotes ? (
                <div className="mt-4">
                  <Field id="notes" label="Observação para o studio">
                    <textarea id="f-notes" rows={3} className="input text-base" placeholder="Ex.: unha quebrada, alergia, formato que você quer…" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                  </Field>
                </div>
              ) : (
                <button type="button" className="btn-ghost btn-sm mt-3 min-h-11 px-0 text-primary-dark" onClick={() => setShowNotes(true)}>
                  + Adicionar observação
                </button>
              )}

              {Object.keys(errors).length > 0 && (
                <p role="alert" className="mt-4 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
                  {Object.keys(errors).length === 1 ? "Confira o campo destacado." : `Confira os ${Object.keys(errors).length} campos destacados.`}
                </p>
              )}

              <div className="mt-6 flex items-start gap-3 rounded-xl bg-primary-soft px-4 py-3 text-sm text-primary-dark">
                <BellIcon />
                <p>
                  <strong>Lembrete sem mensagens:</strong> na próxima tela você salva o horário no calendário do seu celular (iPhone ou
                  Android) e escolhe quando quer ser avisada.
                </p>
              </div>

              <div className="mt-6 hidden items-center justify-between gap-3 lg:flex">
                <button type="button" className="btn-ghost" onClick={() => go(1)}>
                  ← Voltar
                </button>
                <button type="submit" className="btn-primary btn-lg" disabled={submitting}>
                  Confirmar agendamento
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Resumo lateral (computador) */}
        <aside className="hidden lg:block" aria-label="Resumo do agendamento">
          <div className="sticky top-16">
            <Summary summary={summary} step={step} onEdit={go} />
          </div>
        </aside>
      </div>

      {/* Barra fixa (celular) */}
      <MobileBar
        step={step}
        summary={summary}
        submitting={submitting}
        onBack={() => go(Math.max(0, step - 1))}
      />
    </div>
  );
}

/* ====================================================================== */

function Stepper({ step, canGo, onGo }: { step: number; canGo: (i: number) => boolean; onGo: (i: number) => void }) {
  return (
    <nav aria-label="Etapas do agendamento">
      <ol className="flex items-center gap-2 sm:gap-3">
        {STEPS.map((s, i) => {
          const done = i < step;
          const current = i === step;
          const content = (
            <>
              <span
                aria-hidden="true"
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                  done ? "bg-primary-dark text-white" : current ? "bg-primary-dark text-white ring-4 ring-primary-soft" : "bg-sunken text-muted"
                }`}
              >
                {done ? "✓" : i + 1}
              </span>
              <span className={`text-sm font-semibold ${current ? "text-ink" : done ? "text-primary-dark" : "text-muted"} ${current ? "" : "hidden sm:inline"}`}>
                {s}
              </span>
            </>
          );
          return (
            <li key={s} className="flex items-center gap-2 sm:gap-3" aria-current={current ? "step" : undefined}>
              {canGo(i) ? (
                <button type="button" onClick={() => onGo(i)} className="flex min-h-11 items-center gap-2 rounded-full pr-2 hover:bg-primary-soft" aria-label={`Voltar para ${s}`}>
                  {content}
                </button>
              ) : (
                <span className="flex min-h-11 items-center gap-2">{content}</span>
              )}
              {i < STEPS.length - 1 && <span aria-hidden="true" className={`h-px w-6 sm:w-12 ${i < step ? "bg-primary-dark" : "bg-line"}`} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function ServiceList({
  state,
  list,
  selected,
  onPick,
}: {
  state: DemoState | null;
  list: Service[];
  selected: string | null;
  onPick: (s: Service) => void;
}) {
  // Próximo horário livre de cada serviço (qualquer profissional)
  const next = useMemo(() => {
    if (!state) return {} as Record<string, string>;
    return Object.fromEntries(
      list.map((s) => {
        const n = nextSlots(state, s.id, proIdsFor(s.id, "any"), 1, 14)[0];
        return [s.id, n ? `${relativeDay(n.date, fmtShort)}, ${n.time}` : ""];
      }),
    );
  }, [state, list]);

  if (!list.length) return <p className="mt-6 rounded-xl bg-sunken px-4 py-3 text-sm text-muted">Nenhum serviço encontrado. Tente outra palavra.</p>;

  return (
    <ul className="mt-5 grid gap-3 sm:grid-cols-2">
      {list.map((s) => (
        <li key={s.id}>
          <button
            type="button"
            onClick={() => onPick(s)}
            className={`card group flex h-full w-full flex-col p-4 text-left transition-[border-color,box-shadow] hover:border-primary-dark hover:shadow-lift ${
              selected === s.id ? "border-primary-dark ring-2 ring-primary-soft" : "border-field/60"
            }`}
          >
            <span className="flex w-full items-start justify-between gap-3">
              <span className="font-semibold text-ink">
                {s.name}
                {s.popular && <span className="chip ml-2 bg-primary-soft align-middle text-2xs text-primary-dark">Mais pedido</span>}
              </span>
              <span className="shrink-0 font-semibold text-primary-dark">{brl(s.price)}</span>
            </span>
            <span className="mt-1 flex-1 text-sm text-muted">{s.description}</span>
            <span className="mt-3 flex w-full items-center justify-between gap-3 text-sm">
              <span className="text-muted">{s.durationMin} min</span>
              {state ? (
                next[s.id] ? (
                  <span className="flex items-center gap-1.5 font-medium text-success">
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-success" />
                    <span className="sr-only">Próximo horário livre:</span>
                    {next[s.id]}
                  </span>
                ) : (
                  <span className="text-muted">Agenda cheia nos próximos dias</span>
                )
              ) : (
                <span className="h-4 w-24 animate-pulse rounded bg-sunken" aria-hidden="true" />
              )}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function DayStrip({ days, selected, onSelect }: { days: { date: string; closed: boolean; count: number }[]; selected: string | null; onSelect: (d: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Mantém o dia escolhido visível na faixa
    const el = ref.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    el?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [selected]);
  return (
    <div ref={ref} className="-mx-4 mt-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" role="group" aria-label="Próximos dias">
      <div className="flex w-max gap-2">
        {days.map((day) => {
          const on = day.date === selected;
          const disabled = day.closed || day.count === 0;
          const wd = format(d(day.date), "EEE", { locale: ptBR }).replace(".", "");
          const label = relativeDay(day.date, fmtShort);
          return (
            <button
              key={day.date}
              type="button"
              disabled={disabled}
              aria-pressed={on}
              onClick={() => onSelect(day.date)}
              aria-label={`${cap(fmtLong(day.date))}: ${day.closed ? "fechado" : day.count === 0 ? "lotado" : `${day.count} horários`}`}
              className={`flex w-[4.5rem] flex-col items-center rounded-2xl border px-1 py-2.5 transition-colors ${
                on
                  ? "border-primary-dark bg-primary-dark text-white"
                  : disabled
                    ? "cursor-not-allowed border-line bg-sunken text-muted/70"
                    : "border-field bg-white text-ink hover:border-primary-dark"
              }`}
            >
              <span className="text-2xs font-semibold uppercase tracking-wider">{label === "Hoje" || label === "Amanhã" ? label : wd}</span>
              <span className="mt-0.5 font-serif text-2xl font-semibold leading-none">{Number(day.date.slice(8))}</span>
              <span className={`mt-1 text-2xs ${on ? "text-white/85" : disabled ? "" : "text-success"}`}>
                {day.closed ? "fechado" : day.count === 0 ? "lotado" : `${day.count} ${day.count === 1 ? "vaga" : "vagas"}`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

type SummaryData = { service: Service | null; pro: string | null; when: string | null };

function Summary({ summary, step, onEdit }: { summary: SummaryData; step: number; onEdit: (i: number) => void }) {
  return (
    <div className="card overflow-hidden">
      <div className="bg-primary-soft px-5 py-4">
        <p className="eyebrow text-xs text-primary-dark">Seu agendamento</p>
      </div>
      <dl className="divide-y divide-line">
        <ReviewRow label="Serviço" value={summary.service ? summary.service.name : "—"} hint={summary.service ? `${summary.service.durationMin} min` : undefined} onEdit={step > 0 ? () => onEdit(0) : undefined} />
        <ReviewRow label="Quando" value={summary.when ?? "—"} hint={summary.pro ?? undefined} onEdit={step > 1 ? () => onEdit(1) : undefined} />
        <ReviewRow label="Onde" value={business.street} hint={business.neighborhood} />
      </dl>
      <div className="flex items-baseline justify-between border-t border-line px-5 py-4">
        <span className="text-sm text-muted">Valor</span>
        <span className="font-serif text-2xl font-semibold text-primary-dark">{summary.service ? brl(summary.service.price) : "—"}</span>
      </div>
      <p className="border-t border-line px-5 py-3 text-xs text-muted">Pagamento no studio: Pix, cartão ou dinheiro. Remarque grátis até 2 h antes.</p>
    </div>
  );
}

function ReviewRow({ label, value, hint, onEdit }: { label: string; value: string; hint?: string; onEdit?: () => void }) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 py-3">
      <div className="min-w-0">
        <dt className="text-xs text-muted">{label}</dt>
        <dd className="font-medium text-ink">
          {value}
          {hint && <span className="block text-sm font-normal text-muted">{hint}</span>}
        </dd>
      </div>
      {onEdit && (
        <button type="button" onClick={onEdit} className="-mr-2 min-h-11 shrink-0 rounded-full px-3 text-sm font-semibold text-primary-dark hover:bg-primary-soft" aria-label={`Alterar ${label.toLowerCase()}`}>
          Alterar
        </button>
      )}
    </div>
  );
}

function MobileBar({ step, summary, submitting, onBack }: { step: number; summary: SummaryData; submitting: boolean; onBack: () => void }) {
  if (step === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-2xl items-center gap-3">
        <button type="button" onClick={onBack} className="btn-ghost h-12 w-12 shrink-0 p-0 text-xl" aria-label="Voltar">
          ←
        </button>
        <div className="min-w-0 flex-1 text-sm leading-tight">
          <p className="truncate font-semibold text-ink">{summary.service?.name}</p>
          <p className="truncate text-muted">{summary.when ?? "Escolha um horário"}{summary.service ? ` · ${brl(summary.service.price)}` : ""}</p>
        </div>
        {step === 2 && (
          <button type="submit" form="booking-form" className="btn-primary min-h-12 shrink-0 px-5" disabled={submitting}>
            Confirmar
          </button>
        )}
      </div>
    </div>
  );
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={`f-${id}`} className="label">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`h-${id}`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`e-${id}`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </svg>
  );
}
