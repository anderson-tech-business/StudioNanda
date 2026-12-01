import { workingHours } from "@/data/demo";
import { bookingRange, freeSlots, prosForService, type Slot } from "./slots";
import { shift, todaySP, weekday } from "./time";
import type { DemoState } from "./types";

export interface NextSlot extends Slot {
  date: string;
}

/** Ids das profissionais conforme a escolha ("any" = todas que fazem o serviço) */
export function proIdsFor(serviceId: string, choice: string | null | undefined): string[] {
  const all = prosForService(serviceId).map((p) => p.id);
  return !choice || choice === "any" ? all : all.filter((id) => id === choice);
}

/** Primeiros horários livres a partir de hoje (para atalhos "próximo horário") */
export function nextSlots(state: DemoState, serviceId: string, proIds: string[], limit = 1, maxDays = 21): NextSlot[] {
  const out: NextSlot[] = [];
  const { first, last } = bookingRange();
  for (let i = 0, day = first; i <= maxDays && day <= last; i++, day = shift(day, 1)) {
    if (!workingHours[weekday(day)].length) continue;
    for (const s of freeSlots(state, serviceId, day, proIds)) {
      out.push({ ...s, date: day });
      if (out.length >= limit) return out;
    }
  }
  return out;
}

export type DayInfo = { date: string; closed: boolean; count: number };

/** Resumo dos próximos dias (fechado / lotado / quantos horários) */
export function daysOverview(state: DemoState, serviceId: string, proIds: string[], days = 21): DayInfo[] {
  const { first, last } = bookingRange();
  const out: DayInfo[] = [];
  for (let i = 0, day = first; i < days && day <= last; i++, day = shift(day, 1)) {
    const closed = !workingHours[weekday(day)].length;
    out.push({ date: day, closed, count: closed ? 0 : freeSlots(state, serviceId, day, proIds).length });
  }
  return out;
}

/** Agrupa horários em manhã, tarde e noite */
export function groupByPeriod<T extends { time: string }>(slots: T[]) {
  const groups: { label: string; items: T[] }[] = [
    { label: "Manhã", items: [] },
    { label: "Tarde", items: [] },
    { label: "Noite", items: [] },
  ];
  for (const s of slots) {
    const h = Number(s.time.slice(0, 2));
    groups[h < 12 ? 0 : h < 18 ? 1 : 2].items.push(s);
  }
  return groups.filter((g) => g.items.length);
}

/** "Hoje", "Amanhã" ou "qui, 04/12" */
export function relativeDay(date: string, fmtShort: (d: string) => string): string {
  const today = todaySP();
  if (date === today) return "Hoje";
  if (date === shift(today, 1)) return "Amanhã";
  const t = fmtShort(date);
  return t.charAt(0).toUpperCase() + t.slice(1);
}
