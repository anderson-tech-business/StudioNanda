import Link from "next/link";

/** Logotipo tipográfico provisório (trocar pelo logo oficial do studio) */
export function Logo({ href = "/", small = false, light = false }: { href?: string; small?: boolean; light?: boolean }) {
  return (
    <Link
      href={href}
      className={`inline-flex items-baseline gap-1.5 leading-none ${light ? "text-white" : "text-primary-dark"}`}
      aria-label="Studio Nanda Beauty — início"
    >
      <span className={`font-serif font-semibold italic ${small ? "text-2xl" : "text-3xl"}`}>Nanda</span>
      <span className={`text-2xs font-semibold uppercase tracking-[0.3em] ${light ? "text-blush" : "text-gold"}`}>Beauty</span>
    </Link>
  );
}
