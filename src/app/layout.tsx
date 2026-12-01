import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { DemoBanner } from "@/components/DemoBanner";
import { business } from "@/data/demo";
import "./globals.css";

const serif = Fraunces({ subsets: ["latin"], weight: ["500", "600"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

const description =
  "Studio de beleza em Itaquera (Zona Leste de SP): manicure, pedicure, alongamento em gel, design de sobrancelha, cílios, escova e estética. Veja os horários livres, agende online em 1 minuto e receba o lembrete no calendário do seu celular.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://studio-nanda.vercel.app"),
  title: "Studio de Beleza em Itaquera | Studio Nanda Beauty",
  description,
  openGraph: {
    title: "Studio de Beleza em Itaquera | Studio Nanda Beauty",
    description,
    type: "website",
    locale: "pt_BR",
    siteName: business.name,
  },
};

export const viewport: Viewport = { themeColor: "#FCF8F5", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${serif.variable} ${sans.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-12 focus:z-[60] focus:rounded focus:bg-white focus:px-3 focus:py-2">
          Pular para o conteúdo
        </a>
        <DemoBanner />
        {children}
      </body>
    </html>
  );
}
