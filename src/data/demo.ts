/**
 * ============================================================
 *  DADOS DO MODELO DEMONSTRATIVO — Studio Nanda Beauty
 * ============================================================
 *  Este é o ÚNICO arquivo com dados ilustrativos do projeto.
 *  Para a versão final, troque aqui: profissionais, preços,
 *  depoimentos, horários e o gerador de histórico fictício.
 *
 *  Dados reais (listagem pública na Fresha): nome, endereço,
 *  telefone e o posicionamento "studio de beleza" em Itaquera.
 *  Todo o resto (equipe, serviços, preços, horário) é
 *  ilustrativo e precisa ser confirmado com o studio.
 * ============================================================
 */
import type { Appointment, Category, DemoState, Origin, Patient, Payment, Professional, Service, Status } from "@/lib/types";
import { shift, toHHMM, toMin, weekday } from "@/lib/time";

/* ---------------------------------------------------------------
 * 1. Dados reais do negócio
 * ------------------------------------------------------------- */
export const business = {
  name: "Studio Nanda Beauty",
  shortName: "Studio Nanda",
  tagline: "Unhas, sobrancelhas, cílios, cabelo e estética",
  street: "R. São Teodoro, 658",
  neighborhood: "Itaquera",
  city: "São Paulo",
  state: "SP",
  zip: "08290-005",
  fullAddress: "R. São Teodoro, 658 – Itaquera, São Paulo – SP, 08290-005",
  phone: "(11) 97819-0954",
  phoneE164: "+5511978190954",
  /** Domínio sugerido para a versão final (ainda não registrado) */
  site: "https://studionandabeauty.com.br",
  /** Caminho curto que vai na bio do Instagram, no QR do balcão e no Google */
  bookingPath: "/agendar",
  instagram: "@studionandabeauty (a confirmar)",
  mapsEmbedUrl:
    "https://www.google.com/maps?q=R.+S%C3%A3o+Teodoro,+658+-+Itaquera,+S%C3%A3o+Paulo+-+SP,+08290-005&output=embed",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=R.+S%C3%A3o+Teodoro,+658+-+Itaquera,+S%C3%A3o+Paulo+-+SP",
  /** Aproximado (Itaquera / Parque do Carmo) — conferir no Google Maps */
  geo: { lat: -23.5735, lng: -46.4655 },
};

/* ---------------------------------------------------------------
 * 2. Categorias (a cliente começa por aqui)
 * ------------------------------------------------------------- */
export const categories: { id: Category; title: string; short: string; text: string; icon: string }[] = [
  { id: "unhas", title: "Unhas", short: "Unhas", text: "Manicure, pedicure, esmaltação em gel e alongamento.", icon: "nail" },
  { id: "olhar", title: "Sobrancelhas e cílios", short: "Olhar", text: "Design, henna, brow lamination, lash lifting e extensão.", icon: "eye" },
  { id: "cabelo", title: "Cabelo", short: "Cabelo", text: "Escova, hidratação, corte e progressiva.", icon: "hair" },
  { id: "estetica", title: "Estética", short: "Estética", text: "Limpeza de pele e depilação com cera.", icon: "leaf" },
];

/* ---------------------------------------------------------------
 * 3. Profissionais (ilustrativo — confirmar equipe com o studio)
 * ------------------------------------------------------------- */
export const professionals: Professional[] = [
  {
    id: "nanda",
    name: "Nanda",
    role: "Nail designer e designer de sobrancelhas · fundadora",
    bio: "Unhas impecáveis e sobrancelhas que respeitam o seu desenho natural. Cada atendimento começa ouvindo o que você quer.",
    serviceIds: [
      "manicure", "pedicure", "pe-mao", "esmaltacao-gel", "alongamento-gel", "manutencao-alongamento",
      "design-sobrancelha", "design-henna", "brow-lamination",
    ],
    color: "#8A4129",
  },
  {
    id: "camila",
    name: "Camila Rocha",
    role: "Lash designer e esteticista",
    bio: "Cílios fio a fio e volume brasileiro, lash lifting e limpeza de pele.",
    serviceIds: ["lash-lifting", "extensao-cilios", "manutencao-cilios", "design-sobrancelha", "limpeza-pele", "depilacao-buco", "depilacao-pernas"],
    color: "#2F5E6B",
  },
  {
    id: "jessica",
    name: "Jéssica Alves",
    role: "Cabeleireira",
    bio: "Escova, hidratação e progressiva com acabamento que dura a semana inteira.",
    serviceIds: ["escova", "hidratacao", "corte-feminino", "progressiva", "manicure"],
    color: "#6B5A2E",
  },
];

/** Profissional destacada na landing ("Quem atende") */
export const featuredProfessional = { professionalId: "nanda" };

/* ---------------------------------------------------------------
 * 4. Serviços e preços (ilustrativo)
 *    popular: aparece primeiro e com selo "Mais pedido".
 * ------------------------------------------------------------- */
export const services: Service[] = [
  // Unhas
  { id: "manicure", name: "Manicure", category: "unhas", durationMin: 45, price: 35, bookable: true, popular: true, description: "Cutilagem, lixa e esmaltação tradicional." },
  { id: "pedicure", name: "Pedicure", category: "unhas", durationMin: 45, price: 40, bookable: true, description: "Cutilagem, lixa nos pés e esmaltação." },
  { id: "pe-mao", name: "Pé e mão", category: "unhas", durationMin: 90, price: 70, bookable: true, popular: true, description: "Manicure e pedicure no mesmo horário." },
  { id: "esmaltacao-gel", name: "Esmaltação em gel", category: "unhas", durationMin: 60, price: 60, bookable: true, description: "Brilho por até 3 semanas, sem lascar." },
  { id: "alongamento-gel", name: "Alongamento em gel", category: "unhas", durationMin: 150, price: 150, bookable: true, popular: true, description: "Unhas alongadas na fibra ou no molde, formato à sua escolha." },
  { id: "manutencao-alongamento", name: "Manutenção do alongamento", category: "unhas", durationMin: 120, price: 100, bookable: true, description: "A cada 21 dias, para manter o alongamento firme e bonito." },
  // Sobrancelhas e cílios
  { id: "design-sobrancelha", name: "Design de sobrancelha", category: "olhar", durationMin: 30, price: 35, bookable: true, popular: true, description: "Mapeamento e design com pinça ou cera." },
  { id: "design-henna", name: "Design com henna", category: "olhar", durationMin: 45, price: 50, bookable: true, description: "Design + henna para preencher falhas." },
  { id: "brow-lamination", name: "Brow lamination", category: "olhar", durationMin: 60, price: 120, bookable: true, description: "Fios alinhados e penteados por até 6 semanas." },
  { id: "lash-lifting", name: "Lash lifting", category: "olhar", durationMin: 60, price: 120, bookable: true, description: "Curvatura dos seus próprios cílios, sem extensão." },
  { id: "extensao-cilios", name: "Extensão de cílios", category: "olhar", durationMin: 120, price: 160, bookable: true, popular: true, description: "Fio a fio ou volume brasileiro." },
  { id: "manutencao-cilios", name: "Manutenção de cílios", category: "olhar", durationMin: 90, price: 100, bookable: true, description: "Reposição dos fios a cada 15 a 21 dias." },
  // Cabelo
  { id: "escova", name: "Escova", category: "cabelo", durationMin: 45, price: 50, bookable: true, description: "Lisa ou modelada, com lavagem." },
  { id: "hidratacao", name: "Hidratação", category: "cabelo", durationMin: 60, price: 80, bookable: true, description: "Tratamento para brilho e maciez, com escova inclusa." },
  { id: "corte-feminino", name: "Corte feminino", category: "cabelo", durationMin: 60, price: 70, bookable: true, description: "Lavagem, corte e finalização." },
  { id: "progressiva", name: "Progressiva", category: "cabelo", durationMin: 180, price: 220, bookable: true, description: "Alisamento e redução de volume. Valor varia com o comprimento." },
  // Estética
  { id: "limpeza-pele", name: "Limpeza de pele", category: "estetica", durationMin: 90, price: 130, bookable: true, description: "Higienização, extração e máscara calmante." },
  { id: "depilacao-buco", name: "Depilação de buço", category: "estetica", durationMin: 15, price: 15, bookable: true, description: "Com cera, rápida e precisa." },
  { id: "depilacao-pernas", name: "Depilação de pernas", category: "estetica", durationMin: 45, price: 60, bookable: true, description: "Pernas inteiras com cera." },
];

/** Serviços que pedem manutenção: [serviço de manutenção, dias depois] */
export const maintenance: Record<string, [string, number]> = {
  "alongamento-gel": ["manutencao-alongamento", 21],
  "extensao-cilios": ["manutencao-cilios", 21],
};

/* ---------------------------------------------------------------
 * 5. Expediente (ILUSTRATIVO — confirmar com o studio)
 *    0 = domingo ... 6 = sábado. Intervalos em "HH:mm".
 * ------------------------------------------------------------- */
export const workingHours: Record<number, [string, string][]> = {
  0: [],
  1: [],
  2: [["09:00", "19:00"]],
  3: [["09:00", "19:00"]],
  4: [["09:00", "19:00"]],
  5: [["09:00", "19:00"]],
  6: [["08:00", "17:00"]],
};

export const hoursLabel = [
  { days: "Terça a sexta", hours: "9h às 19h" },
  { days: "Sábado", hours: "8h às 17h" },
  { days: "Domingo e segunda", hours: "Fechado" },
];
export const hoursShort = "Ter–sex 9h–19h · Sáb 8h–17h";

/** Intervalo entre horários oferecidos no agendamento (min) */
export const slotStepMin = 30;
/** Quantos dias à frente a cliente pode agendar */
export const bookingWindowDays = 60;
/** Antecedência mínima (h) para a cliente remarcar ou cancelar sozinha */
export const selfServiceMinNoticeH = 2;
/** Antecedência mínima (min) para marcar um horário no mesmo dia */
export const sameDayMinNoticeMin = 60;

/* ---------------------------------------------------------------
 * 6. Depoimentos (EXEMPLOS — não são avaliações reais)
 * ------------------------------------------------------------- */
export const testimonials = [
  { name: "Juliana", procedure: "Alongamento em gel", text: "Marquei de madrugada pelo link da bio, sem esperar ninguém responder. O lembrete apareceu no meu iPhone um dia antes." },
  { name: "Bruna", procedure: "Extensão de cílios", text: "Escolhi o horário vendo a agenda de verdade, sem aquele vai e volta de mensagem. Super prático." },
  { name: "Patrícia", procedure: "Pé e mão", text: "Precisei remarcar e fiz sozinha pelo link que ficou no evento da minha agenda. O horário novo já atualizou." },
  { name: "Larissa", procedure: "Design com henna", text: "Atendimento caprichado e pontual. Agora eu já deixo a próxima marcada antes de sair." },
];

/* ---------------------------------------------------------------
 * 7. Perguntas frequentes (texto ilustrativo, revisar com o studio)
 * ------------------------------------------------------------- */
export const faq = [
  {
    q: "Onde eu agendo?",
    a: "Sempre pelo mesmo link: o botão “Agendar” deste site. Ele também está na bio do Instagram, no Google Maps e no QR Code do balcão do studio. Você vê os horários livres na hora e confirma em menos de um minuto.",
  },
  {
    q: "Como recebo o lembrete do meu horário?",
    a: "Depois de agendar, toque em “Salvar no meu celular”. O horário entra no Calendário do iPhone ou na agenda do Android com os avisos que você escolher (por exemplo, 1 dia e 3 horas antes). Quem avisa é o seu próprio celular — sem mensagens de WhatsApp.",
  },
  {
    q: "Posso remarcar ou cancelar pelo celular?",
    a: "Sim. O evento no seu calendário traz o link “Remarcar ou cancelar”. Também dá para entrar em “Meus horários” e buscar pelo celular. Pedimos até 2 horas de antecedência.",
  },
  {
    q: "Quanto tempo dura a manutenção do alongamento e dos cílios?",
    a: "O ideal é voltar a cada 21 dias. Ao concluir o atendimento, o studio já sugere a próxima manutenção na agenda.",
  },
  {
    q: "Quais formas de pagamento vocês aceitam?",
    a: "Pix, cartão de crédito, cartão de débito e dinheiro.",
  },
  {
    q: "E se eu me atrasar?",
    a: "Chegue com 5 a 10 minutos de antecedência. Atrasos acima de 15 minutos podem exigir remarcação para não atrasar a próxima cliente.",
  },
];

/* ---------------------------------------------------------------
 * 8. Rótulos
 * ------------------------------------------------------------- */
export const statusLabels: Record<Status, string> = {
  confirmado: "Confirmado",
  concluido: "Concluído",
  cancelado: "Cancelado",
  faltou: "Faltou",
  retorno: "Manutenção",
};

export const originLabels: Record<Origin, string> = {
  site: "Site / link direto",
  instagram: "Link da bio do Instagram",
  google: "Google Maps",
  qrcode: "QR Code no studio",
};

export const paymentLabels: Record<Payment, string> = {
  pix: "Pix",
  credito: "Cartão de crédito",
  debito: "Cartão de débito",
  dinheiro: "Dinheiro",
};

/* ---------------------------------------------------------------
 * 9. Clientes fictícios
 * ------------------------------------------------------------- */
const firstNames = [
  "Ana", "Beatriz", "Carla", "Daniela", "Eduarda", "Fabiana", "Gabriela", "Helena", "Isabela", "Jéssica",
  "Karina", "Larissa", "Mariana", "Natália", "Priscila", "Rafaela", "Sabrina", "Tatiane", "Vanessa", "Yasmin",
  "Lucas", "Mateus", "Gabriel", "Thiago", "Bruno", "Felipe", "Rodrigo", "Diego", "André", "Leandro",
  "Adriana", "Bruna", "Camila", "Débora", "Elaine", "Flávia", "Giovana", "Ingrid", "Juliana", "Kelly",
  "Letícia", "Michele", "Paula", "Renata", "Simone", "Talita", "Viviane", "Aline", "Bianca", "Cristiane",
  "Marcos", "Paulo", "Ricardo", "Vinícius", "Caio", "Fernanda", "Gisele", "Jaqueline", "Luana", "Patrícia",
  "Roberta", "Sandra", "Thaís", "Valéria", "Amanda", "Carolina", "Lívia", "Monique", "Raquel", "Stefany",
];
const lastNames = [
  "Silva", "Santos", "Oliveira", "Souza", "Lima", "Pereira", "Ferreira", "Costa", "Rodrigues", "Almeida",
  "Nascimento", "Carvalho", "Gomes", "Martins", "Araújo", "Ribeiro", "Barbosa", "Rocha", "Dias", "Moreira",
];

/* ---------------------------------------------------------------
 * 10. Gerador determinístico de histórico (seed fixa)
 * ------------------------------------------------------------- */
export const seedConfig = {
  seed: 20261130,
  pastDays: 182,
  futureDays: 21,
  patientCount: 70,
  noShowRate: 0.06,
  cancelRate: 0.05,
  /** Ocupação média por profissional (chance de ocupar um horário livre) */
  occupancy: { nanda: 0.6, camila: 0.5, jessica: 0.45 } as Record<string, number>,
  /** Peso de cada serviço no sorteio, por profissional */
  serviceMix: {
    nanda: { manicure: 4, "pe-mao": 3, "esmaltacao-gel": 2.5, "alongamento-gel": 1.5, "design-sobrancelha": 3, "design-henna": 1.5, pedicure: 1.5, "brow-lamination": 0.6 },
    camila: { "extensao-cilios": 1.5, "lash-lifting": 1.5, "design-sobrancelha": 2, "limpeza-pele": 1.2, "depilacao-buco": 1, "depilacao-pernas": 1 },
    jessica: { escova: 4, hidratacao: 2, "corte-feminino": 2, progressiva: 0.8, manicure: 1 },
  } as Record<string, Record<string, number>>,
  origins: { site: 0.25, instagram: 0.45, google: 0.15, qrcode: 0.15 } as Record<Origin, number>,
  payments: { pix: 0.5, credito: 0.25, debito: 0.15, dinheiro: 0.1 } as Record<Payment, number>,
};

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function weighted<T extends string>(rand: () => number, weights: Record<T, number>): T {
  const entries = Object.entries(weights) as [T, number][];
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = rand() * total;
  for (const [k, w] of entries) {
    r -= w;
    if (r <= 0) return k;
  }
  return entries[entries.length - 1][0];
}

const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function generateDemoState(today: string): DemoState {
  const cfg = seedConfig;
  const rand = mulberry32(cfg.seed);
  const svc = Object.fromEntries(services.map((s) => [s.id, s]));

  // Clientes
  const patients: Patient[] = firstNames.slice(0, cfg.patientCount).map((first, i) => {
    const last = lastNames[Math.floor(rand() * lastNames.length)];
    const year = 1970 + Math.floor(rand() * 36);
    const month = 1 + Math.floor(rand() * 12);
    const day = 1 + Math.floor(rand() * 28);
    const phone = `(11) 9${8000 + Math.floor(rand() * 1999)}-${String(1000 + Math.floor(rand() * 8999))}`;
    return {
      id: `p${i + 1}`,
      name: `${first} ${last}`,
      email: `${slug(first)}.${slug(last)}${i + 1}@exemplo.com`,
      phone,
      birthDate: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    };
  });
  // Cada cliente "chega" ao salão em um dia diferente (para existir novos x recorrentes)
  const joinDay = patients.map((_, i) => (i < 20 ? 0 : Math.floor(((i - 20) / (cfg.patientCount - 20)) * cfg.pastDays)));

  const appointments: Appointment[] = [];
  const manutPorDia: Record<string, { patientId: string; serviceId: string; proId: string }[]> = {};
  let seq = 0;

  const start = shift(today, -cfg.pastDays);
  for (let offset = 0; offset <= cfg.pastDays + cfg.futureDays; offset++) {
    const date = shift(start, offset);
    const segments = workingHours[weekday(date)];
    if (!segments.length) continue;
    const isPast = date < today;
    const isToday = date === today;
    // Agenda futura fica menos cheia quanto mais distante
    const futureFactor = isPast || isToday ? 1 : Math.max(0.25, 1 - (offset - cfg.pastDays) / (cfg.futureDays + 4));
    // Sábado é o dia mais cheio
    const dayFactor = weekday(date) === 6 ? 1.25 : 1;

    for (const pro of professionals) {
      const busy: [number, number][] = [];
      const fits = (s: number, e: number) => busy.every(([bs, be]) => e <= bs || s >= be);
      const pickPatient = () => {
        const pool = patients.filter((_, i) => joinDay[i] <= offset);
        return pool[Math.floor(rand() * pool.length)].id;
      };
      const push = (serviceId: string, startMin: number, patientId: string) => {
        const s = svc[serviceId];
        busy.push([startMin, startMin + s.durationMin]);
        let status: Status = "confirmado";
        if (isPast) {
          const r = rand();
          status = r < cfg.noShowRate ? "faltou" : r < cfg.noShowRate + cfg.cancelRate ? "cancelado" : "concluido";
        } else if (rand() < 0.03) {
          status = "cancelado";
        }
        const isMaint = Object.values(maintenance).some(([m]) => m === serviceId);
        if (isMaint && !isPast && status !== "cancelado") status = "retorno";
        const a: Appointment = {
          id: `a${++seq}`,
          patientId,
          serviceId,
          professionalId: pro.id,
          date,
          start: toHHMM(startMin),
          status,
          origin: weighted(rand, cfg.origins),
        };
        if (status === "concluido") {
          a.paidAmount = s.price;
          a.payment = weighted(rand, cfg.payments);
        }
        appointments.push(a);
        const m = maintenance[serviceId];
        if (m && status === "concluido" && rand() < 0.75) {
          let ret = shift(date, m[1]);
          while (!workingHours[weekday(ret)].length) ret = shift(ret, 1);
          (manutPorDia[ret] ??= []).push({ patientId, serviceId: m[0], proId: pro.id });
        }
      };

      // Manutenções (alongamento, cílios) entram primeiro na agenda de quem fez
      for (const job of (manutPorDia[date] ?? []).filter((j) => j.proId === pro.id)) {
        const dur = svc[job.serviceId].durationMin;
        for (const [a, b] of segments) {
          let placed = false;
          for (let m = toMin(b) - dur; m >= toMin(a); m -= 30) {
            if (fits(m, m + dur)) {
              push(job.serviceId, m, job.patientId);
              placed = true;
              break;
            }
          }
          if (placed) break;
        }
      }

      for (const [a, b] of segments) {
        let m = toMin(a);
        const end = toMin(b);
        while (m < end) {
          if (rand() < cfg.occupancy[pro.id] * futureFactor * dayFactor) {
            const serviceId = weighted(rand, cfg.serviceMix[pro.id]);
            const dur = svc[serviceId].durationMin;
            if (m + dur <= end && fits(m, m + dur)) {
              push(serviceId, m, pickPatient());
              m += Math.ceil(dur / 30) * 30;
              continue;
            }
          }
          m += 30;
        }
      }
    }
  }
  return { patients, appointments, blocks: [] };
}

/* ---------------------------------------------------------------
 * 11. Imagens e vídeo (ILUSTRATIVOS — banco de imagens)
 *     Substituir por fotos e vídeos reais do studio (Instagram).
 *     Origem: vídeos da Mixkit (Licença gratuita Mixkit: uso
 *     comercial sem atribuição). As fotos são quadros extraídos
 *     desses mesmos vídeos.
 *     Regra do projeto: sem fotos de antes e depois e sem rostos
 *     de banco de imagem no lugar de profissionais ou clientes reais.
 * ------------------------------------------------------------- */
import corteFemininoImg from "@/assets/media/corte-feminino.jpg";
import coloracaoImg from "@/assets/media/coloracao.jpg";
import escovaImg from "@/assets/media/escova.jpg";
import manicureImg from "@/assets/media/manicure.jpg";
import maquiagemImg from "@/assets/media/maquiagem.jpg";
import destaqueImg from "@/assets/media/destaque.jpg";
import detalheImg from "@/assets/media/detalhe.jpg";
import heroPoster from "@/assets/media/hero-poster.jpg";
import cuidadoPoster from "@/assets/media/cuidado-poster.jpg";
import chamadaPoster from "@/assets/media/chamada-poster.jpg";
import bgSala from "@/assets/media/bg-sala.jpg";
import bgEspelho from "@/assets/media/bg-espelho.jpg";
import bgRecepcao from "@/assets/media/bg-recepcao.jpg";

type Img = { src: typeof destaqueImg; alt: string };

const unhas: Img = { src: manicureImg, alt: "Manicure cuidando das unhas de uma cliente ao lado de esmaltes" };
const olhar: Img = { src: maquiagemImg, alt: "Profissional trabalhando com pincel no rosto da cliente" };
const cabelo: Img = { src: escovaImg, alt: "Cabelo sendo modelado com escova e secador" };
const estetica: Img = { src: destaqueImg, alt: "Cliente de olhos fechados, relaxada durante o atendimento" };

export const media = {
  destaque: { src: destaqueImg, alt: "Cliente de olhos fechados, relaxada durante o atendimento" } as Img,
  detalhe: { src: detalheImg, alt: "Detalhe de um atendimento no studio" } as Img,
  categories: { unhas, olhar, cabelo, estetica } as Record<Category, Img>,
  services: {
    manicure: unhas,
    "pe-mao": unhas,
    "esmaltacao-gel": unhas,
    "alongamento-gel": unhas,
    "design-sobrancelha": olhar,
    "extensao-cilios": olhar,
    "lash-lifting": olhar,
    escova: cabelo,
    hidratacao: { src: coloracaoImg, alt: "Profissional de luvas aplicando tratamento com pincel nas mechas" },
    "corte-feminino": { src: corteFemininoImg, alt: "Cliente de cabelo longo e molhado sentada na cadeira do studio" },
    "limpeza-pele": estetica,
  } as Record<string, Img>,
  /** Fundos (decorativos: sem texto alternativo) */
  backgrounds: { sala: bgSala, espelho: bgEspelho, recepcao: bgRecepcao },
  videos: {
    // Codificado com quadro-chave a cada 4 quadros para acompanhar a rolagem
    hero: { src: "/media/hero-scrub.mp4", mobileSrc: "/media/hero-scrub-mobile.mp4", poster: heroPoster },
    cuidado: {
      src: "/media/cuidado.mp4",
      poster: cuidadoPoster,
      label: "Vídeo ilustrativo: profissional lavando o cabelo de uma cliente no lavatório",
    },
    chamada: {
      src: "/media/chamada.mp4",
      poster: chamadaPoster,
      label: "Vídeo ilustrativo: aplicação de produto com pincel",
    },
  },
};
