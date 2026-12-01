import type { Metadata } from "next";
import Link from "next/link";
import { loadLegalConfig } from "@/lib/legal/loadLegalConfig";

export const metadata: Metadata = {
  title: "Termos de Serviço — C.O.R.E. Showcase Portal",
};

export default function TermosPage() {
  const legal = loadLegalConfig();

  return (
    <article className="space-y-6 rounded-2xl border border-border-subtle bg-surface p-8">
      <header>
        <h1 className="text-2xl font-bold text-text-primary">Termos de Uso e Serviço</h1>
        <p className="mt-2 text-sm text-text-secondary">
          Versão {legal.policy_version} | Vigência: {legal.effective_date}
        </p>
      </header>

      <section className="space-y-2 text-sm text-text-secondary">
        <h2 className="text-lg font-semibold text-text-primary">1. Objeto e Aceite</h2>
        <p>
          Estes Termos regulam o acesso ao portal institucional e ao sandbox demonstrativo mantido por{" "}
          <strong className="text-text-primary">{legal.legal_name}</strong> (CNPJ: {legal.cnpj}). A contratação de sprints ou projetos segue proposta comercial e SOW específicos.
        </p>
      </section>

      <section className="space-y-2 text-sm text-text-secondary">
        <h2 className="text-lg font-semibold text-text-primary">2. Transparência de Dados Sintéticos e Supervisão Humana em IA</h2>
        <p>
          Os conjuntos exibidos em modo estático utilizam dados sintéticos ou públicos de referência. Resultados gerados por assistentes analíticos ou modelos de Inteligência Artificial têm caráter de apoio e exigem validação técnica e jurídica humana antes de decisões financeiras, fiscais ou regulatórias (CDC Arts. 30 e 37).
        </p>
      </section>

      <section className="space-y-2 text-sm text-text-secondary">
        <h2 className="text-lg font-semibold text-text-primary">3. Propriedade Intelectual, Cancelamento e Foro</h2>
        <p>
          Marcas, textos, diagramas e código-fonte seguem a Lei nº 9.610/1998 e a Lei nº 9.609/1998. Para compras online aplicáveis, consulte nossa{" "}
          <Link href="/reembolso/" className="text-accent-violet underline hover:text-white">
            Política de Reembolso (CDC Art. 49)
          </Link>
          . Foro de referência: {legal.jurisdiction}.
        </p>
      </section>
    </article>
  );
}
