"use client";

/**
 * Dados da cliente lembrados NESTE aparelho (opcional, ela escolhe).
 * Na próxima vez o formulário já vem preenchido e "Meus horários"
 * mostra os agendamentos sem precisar digitar o celular.
 */
export interface SavedClient {
  name: string;
  phone: string;
  email: string;
}

const KEY = "studio-nanda-cliente";

export function loadClient(): SavedClient | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as SavedClient) : null;
  } catch {
    return null;
  }
}

export function saveClient(c: SavedClient | null) {
  try {
    if (c) window.localStorage.setItem(KEY, JSON.stringify(c));
    else window.localStorage.removeItem(KEY);
  } catch {
    /* modo privado: ignora */
  }
}
