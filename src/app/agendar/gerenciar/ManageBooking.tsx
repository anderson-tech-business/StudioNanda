"use client";

/**
 * Autoatendimento da cliente: abre pelo link que fica dentro do evento no
 * calendário do celular (ou digitando o celular usado no agendamento).
 * Remarcar gera um lembrete atualizado (mesmo evento, novo horário);
 * cancelar gera o arquivo de cancelamento que remove o evento da agenda.
 */
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AddToCalendar } from "@/components/calendar/AddToCalendar";
import { MonthCalendar } from "@/components/MonthCalendar";
import { business, selfServiceMinNoticeH } from "@/data/demo";
import { loadClient } from "@/lib/client";
import { eventFor } from "@/lib/appointmentEvent";
import { downloadIcs } from "@/lib/calendar";
import { bookingRange, freeSlots, proById, prosForService, serviceById } from "@/lib/slots";
import { updateAppointment, useDemoState } from "@/lib/store";
import { fmtDate, fmtLong, nowMinutesSP, shift, toMin, todaySP } from "@/lib/time";
import type { Appointment } from "@/lib/types";

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const digits = (v: string) => v.replace(/\D/g, "");

/** Ainda dá tempo de mexer sozinha? (antecedência mínima) */
function canSelfServe(a: Appointment) {
  const today = todaySP();
  if (a.date > today) return true;
  if (a.date < today) return false;
  return toMin(a.start) - nowMinutesSP() >= selfServiceMinNoticeH * 60;
}

export function ManageBooking() {
  const params = useSearchParams();
  const router = useRouter();
  const id = params.get("id");
  const state = useDemoState();

  if (!state) return <p className="text-muted">Carregando…</p>;
  if (!id) return <FindByPhone onPick={(apptId) => router.replace(`/agendar/gerenciar?id=${encodeURIComponent(apptId)}`)} />;

  const appt = state.appointments.find((a) => a.id === id);
  if (!appt) {
    return (
      <div className="card p-6">
        <h1 className="font-serif text-3xl font-semibold text-primary-dark">Agendamento não encontrado</h1>
        <p className="mt-2 text-muted">Ele pode ter sido feito em outro navegador. Neste modelo, os dados ficam só no aparelho.</p>
        <Link href="/agendar/gerenciar" className="btn-primary mt-6">Buscar pelo celular</Link>
      </div>
    );
  }
  return <Manage appt={appt} />;
}

function Manage({ appt }: { appt: Appointment }) {
  const state = useDemoState()!;
  const service = serviceById(appt.serviceId);
  const pro = proById(appt.professionalId);
  const [mode, setMode] = useState<"ver" | "remarcar" | "remarcado" | "cancelado">(appt.status === "cancelado" ? "cancelado" : "ver");
  const [month, setMonth] = useState("");
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [error, setError] = useState("");
  useEffect(() => setMonth(todaySP()), []);

  const range = useMemo(() => (month ? bookingRange() : null), [month]);
  // Mesma profissional primeiro; se ela não tiver horário, outras que fazem o serviço
  const proIds = [appt.professionalId, ...prosForService(appt.serviceId).map((p) => p.id).filter((x) => x !== appt.professionalId)];
  const slotsFor = (day: string) => freeSlots(state, appt.serviceId, day, proIds, appt.id);
  const slots = date ? slotsFor(date) : [];

  // Abre o calendário no mês do primeiro dia com horário livre
  useEffect(() => {
    if (mode !== "remarcar" || date || !range) return;
    for (let day = range.first; day <= range.last; day = shift(day, 1)) {
      if (slotsFor(day).length) {
        if (day.slice(0, 7) !== month.slice(0, 7)) setMonth(day);
        break;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, range]);
  const open = appt.status === "confirmado" || appt.status === "retorno";
  const allowed = open && canSelfServe(appt);

  const rows: [string, string][] = [
    ["Serviço", service.name],
    ["Profissional", pro.name],
    ["Data", cap(fmtLong(appt.date))],
    ["Horário", `${appt.start} · ${service.durationMin} min`],
  ];

  return (
    <div>
      <p className="eyebrow text-primary-dark">Meu horário</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-primary-dark">
        {mode === "cancelado" ? "Horário cancelado" : mode === "remarcado" ? "Horário remarcado" : "Remarcar ou cancelar"}
      </h1>

      <dl className={`card mt-6 divide-y divide-line ${mode === "cancelado" ? "opacity-70" : ""}`}>
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[110px_1fr] gap-3 px-5 py-3 text-sm">
            <dt className="text-muted">{k}</dt>
            <dd className={`font-medium ${mode === "cancelado" ? "line-through" : ""}`}>{v}</dd>
          </div>
        ))}
      </dl>

      {mode === "ver" && (
        <>
          {!open && <p className="mt-6 rounded-xl bg-sunken px-4 py-3 text-sm text-muted">Este atendimento não pode mais ser alterado.</p>}
          {open && !allowed && (
            <p className="mt-6 rounded-xl bg-sunken px-4 py-3 text-sm text-ink">
              Faltam menos de {selfServiceMinNoticeH} horas para o horário. Para mudar agora, ligue para o studio: {business.phone}.
            </p>
          )}
          {allowed && (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button type="button" className="btn-primary min-h-12" onClick={() => setMode("remarcar")}>
                Escolher outro horário
              </button>
              <button
                type="button"
                className="btn-outline min-h-12"
                onClick={() => {
                  if (!confirm("Cancelar este horário?")) return;
                  updateAppointment(appt.id, { status: "cancelado" });
                  setMode("cancelado");
                }}
              >
                Cancelar horário
              </button>
            </div>
          )}
        </>
      )}

      {mode === "remarcar" && (
        <section aria-labelledby="t-novo" className="mt-8">
          <h2 id="t-novo" className="font-serif text-2xl font-semibold text-primary-dark">Novo dia e horário</h2>
          {error && <p role="alert" className="mt-2 text-sm font-medium text-danger">{error}</p>}
          {!month || !range ? (
            <p role="status" className="mt-4 text-muted">Carregando agenda…</p>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <MonthCalendar
                month={month}
                onMonthChange={setMonth}
                selected={date ?? undefined}
                onSelect={(dd) => {
                  setDate(dd);
                  setTime(null);
                }}
                isEnabled={(day) => day >= range.first && day <= range.last && slotsFor(day).length > 0}
                minMonth={range.first}
                maxMonth={range.last}
              />
              <div>
                {date ? (
                  <>
                    <p className="text-sm font-medium">{cap(fmtLong(date))}</p>
                    <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Horários disponíveis">
                      {slots.map((s) => (
                        <button
                          key={s.time}
                          type="button"
                          aria-pressed={time === s.time}
                          onClick={() => setTime(s.time)}
                          className={`rounded-xl border px-2 py-2.5 text-sm font-medium transition-colors ${
                            time === s.time ? "border-primary-dark bg-primary-dark text-white" : "border-field bg-white hover:border-primary-dark"
                          }`}
                        >
                          {s.time}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-muted">Selecione um dia disponível no calendário.</p>
                )}
              </div>
            </div>
          )}
          <div className="mt-6 flex items-center justify-between gap-3">
            <button type="button" className="btn-ghost" onClick={() => setMode("ver")}>
              ← Voltar
            </button>
            <button
              type="button"
              className="btn-primary min-h-12"
              disabled={!date || !time}
              onClick={() => {
                if (!date || !time) return;
                const slot = slotsFor(date).find((s) => s.time === time);
                if (!slot) return setError("Esse horário acabou de ser ocupado. Escolha outro.");
                // Mantém a profissional quando ela está livre; senão, a primeira disponível
                const newPro = slot.proIds.includes(appt.professionalId) ? appt.professionalId : slot.proIds[0];
                updateAppointment(appt.id, {
                  date,
                  start: time,
                  professionalId: newPro,
                  reschedules: (appt.reschedules ?? 0) + 1,
                });
                setError("");
                setMode("remarcado");
              }}
            >
              {time ? `Confirmar ${fmtDate(date!)} às ${time}` : "Escolha um horário"}
            </button>
          </div>
        </section>
      )}

      {mode === "remarcado" && (
        <div className="mt-6">
          <AddToCalendar
            event={eventFor(appt)}
            updating
            title="Atualize o lembrete no celular"
            intro="Salve de novo: o calendário troca o horário antigo pelo novo, sem duplicar."
          />
        </div>
      )}

      {mode === "cancelado" && (
        <section className="card mt-6 p-5">
          <h2 className="font-semibold text-ink">Tirar do calendário do celular</h2>
          <p className="mt-1 text-sm text-muted">
            Abra o arquivo de cancelamento para o evento sair da sua agenda. Se o seu app não remover sozinho, apague o
            evento “{service.name}” do dia {fmtDate(appt.date)}.
          </p>
          <button type="button" className="btn-outline btn-sm mt-4 min-h-11" onClick={() => downloadIcs(eventFor(appt), [], true)}>
            Baixar cancelamento
          </button>
          <Link href="/agendar" className="btn-primary btn-sm mt-4 min-h-11 sm:ml-3">
            Agendar outro horário
          </Link>
        </section>
      )}

      <Link href="/" className="btn-ghost mt-8">← Voltar ao início</Link>
    </div>
  );
}

/** Sem link em mãos: encontra os próximos horários pelo celular */
function FindByPhone({ onPick }: { onPick: (id: string) => void }) {
  const state = useDemoState()!;
  const [phone, setPhone] = useState("");
  const [searched, setSearched] = useState(false);
  // Dados lembrados neste aparelho: já mostra os horários sem digitar nada
  useEffect(() => {
    const c = loadClient();
    if (c?.phone) {
      setPhone(c.phone);
      setSearched(true);
    }
  }, []);
  const today = todaySP();
  const dg = digits(phone);
  const found =
    searched && dg.length >= 10
      ? state.appointments
          .filter((a) => {
            const p = state.patients.find((x) => x.id === a.patientId);
            return p && digits(p.phone) === dg && a.date >= today && (a.status === "confirmado" || a.status === "retorno");
          })
          .sort((a, b) => (a.date + a.start < b.date + b.start ? -1 : 1))
      : [];

  return (
    <div>
      <p className="eyebrow text-primary-dark">Meu horário</p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-primary-dark">Meus horários</h1>
      <p className="mt-2 text-muted">Veja, remarque ou cancele. O link também fica dentro do evento no calendário do seu celular.</p>
      <form
        className="card mt-6 flex flex-col gap-3 p-5 sm:flex-row sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          setSearched(true);
        }}
      >
        <div className="flex-1">
          <label htmlFor="f-busca" className="label">Celular usado no agendamento</label>
          <input id="f-busca" type="tel" inputMode="tel" autoComplete="tel-national" className="input" placeholder="(11) 91234-5678" value={phone} onChange={(e) => { setPhone(e.target.value); setSearched(false); }} />
        </div>
        <button type="submit" className="btn-primary min-h-11">Buscar</button>
      </form>
      {searched && (
        <div className="mt-6" role="status">
          {found.length === 0 ? (
            <div className="card p-5">
              <p className="text-sm text-muted">Nenhum horário futuro encontrado para esse número neste aparelho.</p>
              <Link href="/agendar" className="btn-primary btn-sm mt-4 min-h-11">Agendar agora</Link>
            </div>
          ) : (
            <ul className="grid gap-3">
              {found.map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => onPick(a.id)} className="card flex w-full items-center justify-between gap-4 border-field p-4 text-left hover:border-primary-dark">
                    <span>
                      <span className="block font-semibold text-ink">{serviceById(a.serviceId).name}</span>
                      <span className="block text-sm text-muted">{cap(fmtLong(a.date))} às {a.start}</span>
                    </span>
                    <span aria-hidden="true" className="text-2xl text-primary-dark">›</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
