import { HeroSection } from "@/components/gtm/HeroSection";
import { GtmShowcaseClient } from "@/components/gtm/GtmShowcaseClient";
import { SandboxShell } from "@/components/sandbox/SandboxShell";
import { loadProductsCatalog } from "@/lib/gtm/catalog";
import { loadLegalConfig } from "@/lib/legal/loadLegalConfig";

export default function HomePage() {
  const catalog = loadProductsCatalog();
  const legal = loadLegalConfig();

  return (
    <div className="space-y-12">
      <HeroSection />
      <SandboxShell />
      <GtmShowcaseClient catalog={catalog} policyVersion={legal.policy_version} />
    </div>
  );
}
