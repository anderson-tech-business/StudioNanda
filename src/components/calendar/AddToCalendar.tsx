"use client";

/**
 * Bloco "Salvar no meu celular": a cliente escolhe quando quer ser
 * lembrada e o horário entra no calendário do aparelho com esses alarmes.
 * O botão principal se adapta ao sistema (iPhone, Android ou computador).
 */
import { useEffect, useId, useState } from "react";
import {
  defaultReminders,
  detectPlatform,
  downloadIcs,
  googleCalendarUrl,
  reminderOptions,
  type CalEvent,
  type Platform,
} from "@/lib/calendar";

const REMINDER_KEY = "studio-nanda-lembretes";

const copy: Record<Platform, { button: string; steps: string[] }> = {
  ios: {
    button: "Salvar no Calendário do iPhone",
    steps: ["Toque no botão acima.", "Na janela que abrir, toque em “Adicionar ao Calendário”.", "Pronto: o iPhone avisa nos horários escolhidos."],
  },
  android: {
    button: "Salvar na agenda do celular",
    steps: [
      "Toque no botão acima e abra o arquivo baixado.",
      "Escolha o app de agenda (Google Agenda, Samsung Calendar…) e toque em “Salvar”.",
      "Pronto: o celular avisa nos horários escolhidos.",
    ],
  },
  desktop: {
    button: "Baixar para o calendário",
    steps: [
      "Clique no botão acima para baixar o arquivo do evento.",
      "Abra o arquivo: ele entra no Outlook, Calendário do Mac ou Google Agenda.",
      "Se a sua agenda sincroniza com o celular, o aviso aparece lá também.",
    ],
  },
};

export function AddToCalendar({
  event,
  title = "Salve o lembrete no seu celular",
  intro = "O horário entra no calendário do seu celular e ele mesmo te avisa. Sem mensagens.",
  updating = false,
}: {
  event: CalEvent;
  title?: string;
  intro?: string;
  /** Remarcação: explica que o evento antigo será substituído */
  updating?: boolean;
}) {
  const [platform, setPlatform] = useState<Platform>("desktop");
  const [reminders, setReminders] = useState<number[]>(defaultReminders);
  const [saved, setSaved] = useState(false);
  const id = useId();

  useEffect(() => {
    setPlatform(detectPlatform());
    try {
      const raw = window.localStorage.getItem(REMINDER_KEY);
      const list = raw ? (JSON.parse(raw) as number[]) : null;
      if (Array.isArray(list) && list.length) setReminders(list);
    } catch {
      /* sem armazenamento: usa o padrão */
    }
  }, []);

  function toggle(min: number) {
    const next = reminders.includes(min) ? reminders.filter((m) => m !== min) : [...reminders, min];
    setReminders(next);
    setSaved(false);
    try {
      window.localStorage.setItem(REMINDER_KEY, JSON.stringify(next));
    } catch {
      /* ignora */
    }
  }

  const c = copy[platform];

  return (
    <section aria-labelledby={`${id}-t`} className="card overflow-hidden">
      <div className="bg-primary-soft px-5 py-4">
        <h2 id={`${id}-t`} className="font-serif text-2xl font-semibold text-primary-dark">
          {title}
        </h2>
        <p className="mt-1 text-sm text-primary-dark">{intro}</p>
      </div>

      <div className="p-5">
        <fieldset>
          <legend className="label">Quando quer receber o aviso?</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {reminderOptions.map((o) => {
              const on = reminders.includes(o.min);
              return (
                <label
                  key={o.min}
                  className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-dark ${
                    on ? "border-primary-dark bg-primary-dark text-white" : "border-field bg-white text-ink hover:border-primary-dark"
                  }`}
                >
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(o.min)} />
                  <span aria-hidden="true">{on ? "✓" : "+"}</span>
                  {o.label}
                </label>
              );
            })}
          </div>
          {reminders.length === 0 && (
            <p role="status" className="mt-2 text-sm text-danger">
              Sem lembrete marcado: o evento entra no calendário, mas o celular não vai avisar.
            </p>
          )}
        </fieldset>

        <button
          type="button"
          className="btn-primary btn-lg mt-5 w-full"
          onClick={() => {
            downloadIcs(event, reminders);
            setSaved(true);
          }}
        >
          <CalendarIcon />
          {c.button}
        </button>

        {saved && (
          <p role="status" className="mt-3 rounded-xl bg-success-soft px-4 py-3 text-sm text-success">
            Arquivo gerado. Confirme no seu celular para salvar o horário{updating ? " — o evento antigo é substituído pelo novo" : ""}.
          </p>
        )}

        <ol className="mt-5 space-y-2 text-sm text-muted">
          {c.steps.map((s, i) => (
            <li key={s} className="flex gap-3">
              <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sunken text-xs font-semibold text-primary-dark">
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>

        <details className="mt-5 rounded-xl border border-line px-4 py-1 text-sm">
          <summary className="cursor-pointer py-2 font-medium text-ink">Outras opções</summary>
          <div className="space-y-3 pb-3">
            <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm min-h-11">
              Abrir no Google Agenda
            </a>
            <p className="text-xs text-muted">
              Pelo Google Agenda, o aviso segue a notificação padrão da sua agenda (geralmente 30 minutos antes), e não os
              horários escolhidos acima.
            </p>
            {platform !== "desktop" && (
              <button type="button" className="btn-ghost btn-sm min-h-11 px-0" onClick={() => downloadIcs(event, reminders)}>
                Baixar arquivo .ics
              </button>
            )}
          </div>
        </details>
      </div>
    </section>
  );
}

function CalendarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4M12 13v4M10 15h4" />
    </svg>
  );
}
