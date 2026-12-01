"use client";

import { maintenance, workingHours } from "@/data/demo";
import { addAppointment, getState, updateAppointment } from "./store";
import { freeSlots } from "./slots";
import { shift, weekday } from "./time";
import type { Appointment, Payment } from "./types";

/**
 * Conclui um atendimento. Se o serviço pede manutenção (alongamento em gel,
 * extensão de cílios), já reserva a próxima na agenda da mesma profissional.
 */
export function concludeAppointment(a: Appointment, paidAmount: number, payment?: Payment): Appointment | null {
  updateAppointment(a.id, { status: "concluido", paidAmount, payment: paidAmount > 0 ? payment : undefined });
  const m = maintenance[a.serviceId];
  if (!m) return null;
  const [maintId, days] = m;

  const state = getState();
  const exists = state.appointments.some(
    (x) => x.patientId === a.patientId && x.serviceId === maintId && x.date > a.date && x.status !== "cancelado",
  );
  if (exists) return null;

  let date = shift(a.date, days);
  for (let tries = 0; tries < 10; tries++) {
    if (workingHours[weekday(date)].length) {
      const slot = freeSlots(state, maintId, date, [a.professionalId])[0];
      if (slot) {
        return addAppointment({
          patientId: a.patientId,
          serviceId: maintId,
          professionalId: a.professionalId,
          date,
          start: slot.time,
          status: "retorno",
          origin: a.origin,
          notes: "Manutenção sugerida automaticamente ao concluir o atendimento.",
        });
      }
    }
    date = shift(date, 1);
  }
  return null;
}
