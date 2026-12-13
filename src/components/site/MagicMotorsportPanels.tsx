import { Box, CheckCircle2, Cpu, ShieldCheck } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import type { WooProduct } from "@/lib/woo/types";
import { magicAttributeItems, parseCableDescription } from "@/lib/magic-motorsport";

export { parseCableDescription } from "@/lib/magic-motorsport";

type PanelProps = { woo: WooProduct };

export function MagicDescriptionPanel({ woo }: PanelProps) {
  const { t } = useLocale();
  const full = woo.description || woo.short_description || "";
  const { overviewHtml } = parseCableDescription(full);
  return overviewHtml ? (
    <div className="min-w-0 max-w-full overflow-x-auto text-start">
      <div className="prose prose-slate max-w-none break-words text-foreground/85 dark:prose-invert" dangerouslySetInnerHTML={{ __html: overviewHtml }} />
    </div>
  ) : <p className="text-muted-foreground">{t("product.noDescription")}</p>;
}

export function MagicEcuCompatibilityPanel({ woo }: PanelProps) {
  const { t } = useLocale();
  const attributes = magicAttributeItems(woo.attributes, /^(?:ECU Compatibility|Supported ECU|Compatibility)$/i);
  const { ecuList } = parseCableDescription(woo.description || woo.short_description || "");
  const items = attributes.length ? attributes : ecuList;
  if (!items.length) return <p className="text-muted-foreground">{t("product.noEcuCompatibility", "No ECU compatibility list provided.")}</p>;
  return (
    <div className="max-w-4xl space-y-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-primary">
        <Cpu aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span>{t("product.tabEcuCompatibility", "ECU Compatibility")} ({items.length})</span>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <li key={`${index}-${item}`} className="flex min-w-0 items-start gap-3 rounded-lg border border-border bg-card p-4">
            <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span className="min-w-0 break-words text-sm text-foreground">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MagicCompatibleBrandsPanel({ woo }: PanelProps) {
  const { t } = useLocale();
  const attributes = magicAttributeItems(woo.attributes, /^(?:Main Compatible Brands?|Compatible Brands)$/i);
  const { brandList } = parseCableDescription(woo.description || woo.short_description || "");
  const items = attributes.length ? attributes : brandList;
  if (!items.length) return <p className="text-muted-foreground">{t("product.noCompatibleBrands", "No compatible brands list provided.")}</p>;
  return (
    <div className="max-w-4xl space-y-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-primary">
        <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span>{t("product.tabCompatibleBrands", "Compatible Brands")}</span>
      </div>
      <ul className="flex flex-wrap gap-3">
        {items.map((item, index) => <li key={`${index}-${item}`} className="max-w-full break-words rounded-lg border border-border bg-secondary px-4 py-3 text-sm font-semibold text-foreground">{item}</li>)}
      </ul>
    </div>
  );
}

export function MagicInsideKitPanel({ woo }: PanelProps) {
  const { t } = useLocale();
  const items = magicAttributeItems(woo.attributes, /^(?:Inside (?:the|a) kit|Package contents?|Kit contents?)$/i);
  if (!items.length) return <p className="text-muted-foreground">{t("product.noKitContents", "Package contents have not been provided.")}</p>;
  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-primary">
        <Box aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span>{t("product.tabInsideKit", "Inside the kit")}</span>
      </div>
      <ul className="divide-y divide-border rounded-xl border border-border bg-card">
        {items.map((item, index) => (
          <li key={`${index}-${item}`} className="flex min-w-0 items-start gap-3 p-4 text-sm text-foreground">
            <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span className="min-w-0 break-words">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}