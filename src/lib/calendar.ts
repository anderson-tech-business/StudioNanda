/**
 * Lembretes no calendário do celular da cliente.
 *
 * Em vez de mensagens de WhatsApp, o agendamento vira um evento no
 * calendário do próprio aparelho (iPhone: app Calendário; Android:
 * Google Agenda, Samsung Calendar etc.) com alarmes já configurados.
 * O próprio celular avisa a cliente: sem custo por mensagem, sem
 * depender de internet na hora e sem número de WhatsApp envolvido.
 *
 * - Arquivo .ics (padrão iCalendar, RFC 5545) com VALARM: abre direto
 *   no Calendário do iPhone e nos apps de agenda do Android, com os
 *   lembretes que a cliente escolheu.
 * - Link do Google Agenda: alternativa para quem usa só o Google. O
 *   Google ignora alarmes vindos do link e aplica a notificação padrão
 *   da agenda da cliente (normalmente 30 min antes).
 * - Remarcou? O novo arquivo usa o MESMO UID com SEQUENCE maior, então
 *   o calendário atualiza o evento em vez de duplicar.
 * - Cancelou? Arquivo com METHOD:CANCEL remove o evento (onde o app
 *   suporta); a tela também orienta a apagar manualmente.
 */
import { business } from "@/data/demo";
import { toHHMM, toMin } from "./time";

export interface CalEvent {
  title: string;
  date: string; // yyyy-MM-dd (horário de São Paulo)
  start: string; // HH:mm
  durationMin: number;
  details: string;
  uid: string;
  /** Link para a cliente remarcar ou cancelar sozinha */
  url?: string;
  /** Aumenta a cada remarcação (o calendário substitui o evento antigo) */
  sequence?: number;
}

/** Opções de lembrete oferecidas à cliente (minutos antes do horário) */
export const reminderOptions = [
  { min: 24 * 60, label: "1 dia antes" },
  { min: 3 * 60, label: "3 horas antes" },
  { min: 60, label: "1 hora antes" },
  { min: 30, label: "30 minutos antes" },
] as const;

export const defaultReminders = [24 * 60, 3 * 60];

const stamp = (date: string, hhmm: string) => `${date.replace(/-/g, "")}T${hhmm.replace(":", "")}00`;

function endOf(ev: CalEvent) {
  // Atendimentos nunca passam da meia-noite
  return toHHMM(toMin(ev.start) + ev.durationMin);
}

export function googleCalendarUrl(ev: CalEvent): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: ev.title,
    dates: `${stamp(ev.date, ev.start)}/${stamp(ev.date, endOf(ev))}`,
    ctz: "America/Sao_Paulo",
    details: ev.url ? `${ev.details}\n\nRemarcar ou cancelar: ${ev.url}` : ev.details,
    location: business.fullAddress,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** Quebra linhas longas (máx. 75 octetos por linha, RFC 5545 §3.1) */
function fold(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const out: string[] = [];
  let cur = "";
  let curLen = 0;
  for (const ch of line) {
    const len = new TextEncoder().encode(ch).length;
    const limit = out.length === 0 ? 75 : 74; // linhas seguintes começam com espaço
    if (curLen + len > limit) {
      out.push(cur);
      cur = "";
      curLen = 0;
    }
    cur += ch;
    curLen += len;
  }
  out.push(cur);
  return out.join("\r\n ");
}

function reminderText(min: number) {
  if (min >= 24 * 60) return `Amanhã você tem horário no ${business.shortName}`;
  if (min >= 60) return `Seu horário no ${business.shortName} é daqui a ${min / 60} h`;
  return `Seu horário no ${business.shortName} é daqui a ${min} min`;
}

function trigger(min: number) {
  if (min % (24 * 60) === 0) return `-P${min / (24 * 60)}D`;
  if (min % 60 === 0) return `-PT${min / 60}H`;
  return `-PT${min}M`;
}

const TZ_BLOCK = [
  "BEGIN:VTIMEZONE",
  "TZID:America/Sao_Paulo",
  "BEGIN:STANDARD",
  "DTSTART:19700101T000000",
  "TZOFFSETFROM:-0300",
  "TZOFFSETTO:-0300",
  "TZNAME:-03",
  "END:STANDARD",
  "END:VTIMEZONE",
];

const domain = business.site.replace(/^https?:\/\//, "");

export function icsContent(ev: CalEvent, reminders: number[] = defaultReminders, cancel = false): string {
  const now = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const alarms = cancel
    ? []
    : [...new Set(reminders)]
        .sort((a, b) => b - a)
        .flatMap((min) => ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(reminderText(min))}`, `TRIGGER:${trigger(min)}`, "END:VALARM"]);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${business.name}//Agenda online//PT-BR`,
    "CALSCALE:GREGORIAN",
    `METHOD:${cancel ? "CANCEL" : "PUBLISH"}`,
    ...TZ_BLOCK,
    "BEGIN:VEVENT",
    `UID:${ev.uid}@${domain}`,
    `SEQUENCE:${(ev.sequence ?? 0) + (cancel ? 1 : 0)}`,
    `DTSTAMP:${now}`,
    `DTSTART;TZID=America/Sao_Paulo:${stamp(ev.date, ev.start)}`,
    `DTEND;TZID=America/Sao_Paulo:${stamp(ev.date, endOf(ev))}`,
    `SUMMARY:${esc(cancel ? `Cancelado: ${ev.title}` : ev.title)}`,
    `DESCRIPTION:${esc(ev.url ? `${ev.details}\n\nRemarcar ou cancelar: ${ev.url}` : ev.details)}`,
    `LOCATION:${esc(business.fullAddress)}`,
    `GEO:${business.geo.lat};${business.geo.lng}`,
    ...(ev.url ? [`URL:${ev.url}`] : []),
    `STATUS:${cancel ? "CANCELLED" : "CONFIRMED"}`,
    "TRANSP:OPAQUE",
    ...alarms,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

export function downloadIcs(ev: CalEvent, reminders: number[] = defaultReminders, cancel = false) {
  const blob = new Blob([icsContent(ev, reminders, cancel)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = cancel ? "cancelamento-studio-nanda.ics" : "meu-horario-studio-nanda.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export type Platform = "ios" | "android" | "desktop";

/** Detecta o sistema para mostrar o botão e as instruções certas */
export function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent;
  // iPadOS se apresenta como Mac, mas tem tela de toque
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}
