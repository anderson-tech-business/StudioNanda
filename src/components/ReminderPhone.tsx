import { business } from "@/data/demo";

/**
 * Celular de exemplo mostrando o aviso do calendário na tela de bloqueio.
 * Puramente ilustrativo (role="img" com descrição completa).
 */
export function ReminderPhone({ service, when, note }: { service: string; when: string; note?: string }) {
  const street = business.street;
  return (
    <figure className="flex flex-col items-center">
      <div
        role="img"
        aria-label={`Exemplo de tela de celular com o aviso do calendário: ${service} no ${business.name}, ${when}, ${street}.`}
        className="relative h-[460px] w-[230px] rounded-[2.6rem] border-[10px] border-ink bg-gradient-to-b from-primary-deep via-primary-dark to-night p-4 shadow-float sm:h-[520px] sm:w-[260px]"
      >
        <div aria-hidden="true" className="mx-auto h-5 w-20 rounded-full bg-ink" />
        <p className="mt-8 text-center text-sm font-medium text-on-dark-muted">terça-feira, 2 de dezembro</p>
        <p className="text-center font-sans text-6xl font-light tracking-tight text-white">9:41</p>
        <div className="mt-8 space-y-2">
          <Notification title={`${service} — ${business.shortName}`} body={`${when} · ${street}`} time="agora" />
          <Notification title={`${business.shortName}: amanhã é dia!`} body={`${service} · ${when}`} time="ontem" faded />
        </div>
      </div>
      {note && <figcaption className="mt-3 text-xs text-muted">{note}</figcaption>}
    </figure>
  );
}

function Notification({ title, body, time, faded }: { title: string; body: string; time: string; faded?: boolean }) {
  return (
    <div className={`rounded-2xl bg-white/85 p-3 text-ink shadow-lg backdrop-blur ${faded ? "opacity-70" : ""}`}>
      <div className="flex items-center justify-between text-2xs uppercase tracking-wide text-muted">
        <span className="flex items-center gap-1.5">
          <span className="flex h-4 w-4 flex-col overflow-hidden rounded-[4px] bg-white text-center text-[7px] font-bold leading-none shadow">
            <span className="block bg-danger py-px text-white">DEZ</span>
            <span className="block pt-px text-ink">2</span>
          </span>
          Calendário
        </span>
        <span>{time}</span>
      </div>
      <p className="mt-1 text-sm font-semibold leading-tight">{title}</p>
      <p className="text-xs text-muted">{body}</p>
    </div>
  );
}
