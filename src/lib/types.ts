export type Category = "unhas" | "olhar" | "cabelo" | "estetica";

export type Status = "confirmado" | "concluido" | "cancelado" | "faltou" | "retorno";

export type Origin = "site" | "instagram" | "google" | "qrcode";

export type Payment = "pix" | "credito" | "debito" | "dinheiro";

export type Role = "admin" | "pro";

export interface Professional {
  id: string;
  name: string;
  role: string;
  bio: string;
  serviceIds: string[];
  /** Cor de identificação na agenda */
  color: string;
}

export interface Service {
  id: string;
  name: string;
  category: Category;
  durationMin: number;
  price: number;
  /** Exibido para a cliente no fluxo público */
  bookable: boolean;
  /** Mais pedido: aparece primeiro, com selo */
  popular?: boolean;
  description: string;
}

/** Cliente (o nome do tipo foi mantido do modelo original) */
export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  birthDate: string; // yyyy-MM-dd ou "" quando não informado
}

export interface Appointment {
  id: string;
  patientId: string;
  serviceId: string;
  professionalId: string;
  date: string; // yyyy-MM-dd (horário de São Paulo)
  start: string; // HH:mm
  status: Status;
  origin: Origin;
  /** Valor efetivamente cobrado (somente concluídos) */
  paidAmount?: number;
  payment?: Payment;
  notes?: string;
  /** Quantas vezes foi remarcado (vira o SEQUENCE do evento no calendário) */
  reschedules?: number;
  createdInDemo?: boolean;
}

export interface Block {
  id: string;
  professionalId: string;
  date: string;
  start: string;
  end: string;
  reason: string;
}

export interface DemoState {
  patients: Patient[];
  appointments: Appointment[];
  blocks: Block[];
}

export interface Session {
  role: Role;
  professionalId?: string;
}
