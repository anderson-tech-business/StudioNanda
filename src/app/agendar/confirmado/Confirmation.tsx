"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AddToCalendar } from "@/components/calendar/AddToCalendar";
import { business } from "@/data/demo";
import { eventFor } from "@/lib/appointmentEvent";
import { proById, serviceById } from "@/lib/slots";
import { useDemoState } from "@/lib/store";
import { brl, fmtLong } from "@/lib/time";

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export function Confirmation() {
  const params = useSearchParams();
  const id = params.get("id");
  const state = useDemoState();
  if (!state) return <p role="status" className="text-muted">Carregando…</p>;

  const appt = state.appointments.find((a) => a.id === id);
  if (!appt) {
    return (
      <div className="card p-6">
        <h1 className="font-serif text-3xl font-semibold text-primary-dark">Agendamento não encontrado</h1>
        <p className="mt-2 text-muted">Ele pode ter sido feito em outro navegador.</p>
        <Link href="/agendar" className="btn-primary mt-6">Fazer um agendamento</Link>
      </div>
    );
  }
  const service = serviceById(appt.serviceId);
  const pro = proById(appt.professionalId);
  const patient = state.patients.find((p) => p.id === appt.patientId);
  const first = patient?.name.split(" ")[0];

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
      <div>
        <div aria-hidden="true" className="flex h-16 w-16 animate-pop items-center justify-center rounded-full bg-success text-3xl text-white">
          ✓
        </div>
        <h1 className="mt-5 font-serif text-4xl font-semibold text-primary-dark sm:text-5xl">
          {first ? `Tudo certo, ${first}!` : "Horário confirmado!"}
        </h1>
        <p className="mt-2 text-lg text-muted">Seu horário está reservado. Falta só salvar o lembrete no celular.</p>

        {/* Ticket */}
        <div className="card mt-6 overflow-hidden">
          <div className="flex items-center gap-4 bg-primary-dark px-5 py-4 text-white">
            <div className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-white/15 py-1.5">
              <span className="text-2xs font-semibold uppercase tracking-wider">{fmtLong(appt.date).split(" de ")[1]?.slice(0, 3)}</span>
              <span className="font-serif text-2xl font-semibold leading-none">{Number(appt.date.slice(8))}</span>
            </div>
            <div className="min-w-0">
              <p className="truncate font-serif text-xl font-semibold">{service.name}</p>
              <p className="text-sm text-on-dark-muted">
                {cap(fmtLong(appt.date).split(",")[0])} · {appt.start} · {service.durationMin} min
              </p>
            </div>
          </div>
          <dl className="divide-y divide-line text-sm">
            {[
              ["Com", pro.name],
              ["Valor", `${brl(service.price)} · pagamento no studio`],
              ["Endereço", business.fullAddress],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[90px_1fr] gap-3 px-5 py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-2 border-t border-line px-5 py-4">
            <a href={business.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm min-h-11">
              Como chegar
            </a>
            <Link href={`/agendar/gerenciar?id=${encodeURIComponent(appt.id)}`} className="btn-ghost btn-sm min-h-11">
              Remarcar ou cancelar
            </Link>
          </div>
        </div>

        <p className="mt-4 text-sm text-muted">
          Precisa mudar? O link “Remarcar ou cancelar” também fica dentro do evento no seu calendário e em “Meus horários”, aqui no
          site. Até 2 horas antes, sem precisar ligar.
        </p>
      </div>

      <div className="lg:sticky lg:top-16">
        <AddToCalendar event={eventFor(appt)} />
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/agendar" className="btn-ghost">+ Agendar outro serviço</Link>
          <Link href="/" className="btn-ghost">Voltar ao início</Link>
        </div>
      </div>
    </div>
  );
}
