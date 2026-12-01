import { business } from "@/data/demo";
import type { CalEvent } from "./calendar";
import { proById, serviceById } from "./slots";
import type { Appointment } from "./types";

/** Link para a cliente remarcar ou cancelar (vai dentro do evento do calendário) */
export function manageUrl(appt: Appointment): string {
  const origin = typeof window !== "undefined" ? window.location.origin : business.site;
  return `${origin}/agendar/gerenciar?id=${encodeURIComponent(appt.id)}`;
}

/** Converte um agendamento no evento que vai para o calendário do celular */
export function eventFor(appt: Appointment): CalEvent {
  const service = serviceById(appt.serviceId);
  const pro = proById(appt.professionalId);
  return {
    title: `${service.name} — ${business.name}`,
    date: appt.date,
    start: appt.start,
    durationMin: service.durationMin,
    details: `Atendimento com ${pro.name}.\nEndereço: ${business.fullAddress}\nTelefone: ${business.phone}\n\nChegue com 5 a 10 minutos de antecedência.\nComo chegar: ${business.mapsUrl}`,
    uid: appt.id,
    url: manageUrl(appt),
    sequence: appt.reschedules ?? 0,
  };
}
