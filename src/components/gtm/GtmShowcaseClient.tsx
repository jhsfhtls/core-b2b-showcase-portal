"use client";

import { useState } from "react";
import {
  applyPackagePreset,
  summarizeSelection,
  type ProductsCatalog,
} from "@/lib/gtm/catalogShared";
import { LeadFormLGPD } from "./LeadFormLGPD";
import { PaybackSimulator } from "./PaybackSimulator";
import { SolutionBuilder } from "./SolutionBuilder";

interface GtmShowcaseClientProps {
  catalog: ProductsCatalog;
  policyVersion: string;
}

export function GtmShowcaseClient({ catalog, policyVersion }: GtmShowcaseClientProps) {
  const [activePackageId, setActivePackageId] = useState<string | null>("starter");
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    applyPackagePreset(catalog, "starter")
  );

  function handleSelectPackage(packageId: string): void {
    setActivePackageId(packageId);
    setSelectedIds(applyPackagePreset(catalog, packageId));
  }

  function handleToggleProduct(productId: string): void {
    setActivePackageId(null);
    setSelectedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }

  const summary = summarizeSelection(catalog, selectedIds);

  return (
    <div className="space-y-10">
      <SolutionBuilder
        catalog={catalog}
        selectedIds={selectedIds}
        activePackageId={activePackageId}
        summary={summary}
        onSelectPackage={handleSelectPackage}
        onToggleProduct={handleToggleProduct}
      />
      <PaybackSimulator summary={summary} />
      <LeadFormLGPD selectedIds={selectedIds} policyVersion={policyVersion} />
    </div>
  );
}
