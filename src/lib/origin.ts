"use client";

/**
 * De onde a cliente veio. O mesmo link de agendamento é divulgado em
 * vários lugares com um marcador: ?origem=instagram (bio), ?origem=qrcode
 * (balcão do studio), ?origem=google (Google Maps). O marcador é guardado
 * na sessão e vai junto no agendamento — o dashboard mostra qual canal
 * traz mais clientes.
 */
import type { Origin } from "./types";

const KEY = "studio-nanda-origem";
const valid: Origin[] = ["site", "instagram", "google", "qrcode"];

export function captureOrigin(search: string) {
  try {
    const o = new URLSearchParams(search).get("origem") as Origin | null;
    if (o && valid.includes(o)) window.sessionStorage.setItem(KEY, o);
  } catch {
    /* ignora */
  }
}

export function currentOrigin(): Origin {
  try {
    const o = window.sessionStorage.getItem(KEY) as Origin | null;
    return o && valid.includes(o) ? o : "site";
  } catch {
    return "site";
  }
}
