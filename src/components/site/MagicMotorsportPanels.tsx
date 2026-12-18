import { Box, CheckCircle2, Cpu, ShieldCheck, Sparkles } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";

export { parseCableDescription } from "@/lib/magic-motorsport";

/** The product's own WordPress description, without the compatibility lists moved to their tab. */
export function MagicDescriptionPanel({ html }: { html: string }) {
  if (!html) return null;
  return (
    <div className="min-w-0 max-w-full overflow-x-auto text-start">
      <div className="wp-content text-foreground/85" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

const LIST_ICONS = { features: Sparkles, insideKit: Box, warranty: ShieldCheck } as const;

/** One WordPress attribute shown as a list: Features, Inside the kit or Warranty & updates. */
export function MagicListPanel({ kind, items, label }: { kind: keyof typeof LIST_ICONS; items: string[]; label: string }) {
  if (!items.length) return null;
  const Icon = LIST_ICONS[kind];
  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-primary">
        <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span>{label}</span>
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

/** Compatible ECUs and compatible brands in one tab; a list with no WordPress data is left out. */
export function MagicCompatibilityPanel({ ecu, brands }: { ecu: string[]; brands: string[] }) {
  const { t } = useLocale();
  if (!ecu.length && !brands.length) return null;
  return (
    <div className="max-w-4xl space-y-8">
      {ecu.length > 0 && (
        <section className="space-y-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Cpu aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t("product.compatibleEcus", "Compatible ECUs")} ({ecu.length})</span>
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ecu.map((item, index) => (
              <li key={`${index}-${item}`} className="flex min-w-0 items-start gap-3 rounded-lg border border-border bg-card p-4">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="min-w-0 break-words text-sm text-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {brands.length > 0 && (
        <section className="space-y-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-primary">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t("product.tabCompatibleBrands", "Compatible Brands")} ({brands.length})</span>
          </h3>
          <ul className="flex flex-wrap gap-3">
            {brands.map((item, index) => (
              <li key={`${index}-${item}`} className="max-w-full break-words rounded-lg border border-border bg-secondary px-4 py-3 text-sm font-semibold text-foreground">
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
