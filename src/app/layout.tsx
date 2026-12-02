import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import type { ReactNode } from "react";
import { CookieBannerANPD } from "@/components/legal/CookieBannerANPD";
import { CorporateFooter } from "@/components/legal/CorporateFooter";
import { loadLegalConfig } from "@/lib/legal/loadLegalConfig";
import { CONSENT_DEFAULT_INLINE_SCRIPT } from "@/lib/security/consentMode";
import "./globals.css";

const inter = localFont({
  src: "../../public/fonts/InterVariable.woff2",
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "../../public/fonts/JetBrainsMono-Regular.woff2",
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "C.O.R.E. B2B Showcase Portal — Engenharia de Dados, IA e Arquitetura",
  description:
    "Portal institucional B2B Open-Core com vitrine componível P01..P10, Sandbox analítico client-side via DuckDB-Wasm e blindagem POP_T_178.",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const legal = loadLegalConfig();

  return (
    <html lang="pt-BR" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULT_INLINE_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-void text-text-primary antialiased">
        <a href="#conteudo-principal" className="skip-link">
          Ir para o conteúdo principal
        </a>

        {legal.is_demo_placeholder && (
          <div
            role="status"
            className="bg-accent-mint px-4 py-2 text-center text-xs font-bold text-void"
          >
            {legal.environment_banner}
          </div>
        )}

        <header className="border-b border-border-subtle bg-surface">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
            <Link href="/" className="text-lg font-bold tracking-tight text-text-primary">
              C.O.R.E. <span className="text-accent-mint">Showcase Portal</span>
            </Link>
            <nav aria-label="Navegação principal" className="flex flex-wrap items-center gap-5 text-sm">
              <Link href="/" className="text-accent-violet hover:text-white">
                Início
              </Link>
              <Link href="/#configurador" className="text-accent-violet hover:text-white">
                Soluções P01..P10
              </Link>
              <Link href="/#sandbox" className="text-accent-violet hover:text-white">
                Sandbox SQL
              </Link>
              <Link href="/#simulador" className="text-accent-violet hover:text-white">
                Simulador
              </Link>
              <Link href="/#auditoria-expressa" className="text-accent-violet hover:text-white">
                Auditoria 1h
              </Link>
              <Link href="/privacidade/" className="text-accent-violet hover:text-white">
                Privacidade
              </Link>
            </nav>
          </div>
        </header>

        <main id="conteudo-principal" tabIndex={-1} className="mx-auto max-w-6xl px-6 py-10">
          {children}
        </main>

        <CorporateFooter legal={legal} />
        <CookieBannerANPD policyVersion={legal.policy_version} />
      </body>
    </html>
  );
}
