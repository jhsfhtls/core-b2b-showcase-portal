import type { Metadata } from "next";
import { loadLegalConfig } from "@/lib/legal/loadLegalConfig";

export const metadata: Metadata = {
  title: "Política de Reembolso (CDC Art. 49) — C.O.R.E. Showcase Portal",
};

export default function ReembolsoPage() {
  const legal = loadLegalConfig();

  return (
    <article className="space-y-6 rounded-2xl border border-border-subtle bg-surface p-8">
      <header>
        <h1 className="text-2xl font-bold text-text-primary">Política de Reembolso e Direito de Arrependimento</h1>
        <p className="mt-2 text-sm text-text-secondary">
          Em conformidade com o Art. 49 do Código de Defesa do Consumidor (Lei nº 8.078/1990)
        </p>
      </header>

      <section className="space-y-2 text-sm text-text-secondary">
        <h2 className="text-lg font-semibold text-text-primary">1. Prazo Incondicional de 7 Dias Corridos</h2>
        <p>
          Qualquer contratação digital ou assinatura realizada fora do estabelecimento comercial pode ser cancelada em até{" "}
          <strong className="text-text-primary">7 (sete) dias corridos</strong> a contar da contratação ou do recebimento do acesso, sem multa contratual e sem necessidade de justificativa.
        </p>
      </section>

      <section className="space-y-2 text-sm text-text-secondary">
        <h2 className="text-lg font-semibold text-text-primary">2. Estorno Integral e Canal Direto</h2>
        <p>
          Solicitações dentro do prazo recebem estorno de 100% do valor pago pelo mesmo meio de pagamento utilizado. Para acionar o cancelamento sem obstáculos, escreva para o SAC{" "}
          <span className="font-mono text-accent-mint">{legal.sac_email}</span> informando o protocolo da contratação.
        </p>
      </section>
    </article>
  );
}
