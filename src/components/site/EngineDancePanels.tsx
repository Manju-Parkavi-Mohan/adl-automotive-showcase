import { ShieldCheck, Wrench } from "lucide-react";
import { EculiteImagesPanel } from "@/components/site/EculiteProductPanels";
import { useLocale } from "@/i18n/LocaleProvider";
import type { WooProduct } from "@/lib/woo/types";

type PanelProps = {
  woo: WooProduct;
  onZoom: (index: number) => void;
};

/** Use the WooCommerce description and gallery; gallery indices match the PDP lightbox. */
export function EngineDanceFunctionsPanel({ woo, onZoom }: PanelProps) {
  const { t } = useLocale();
  const html = woo.description || woo.short_description;
  return (
    <div className="min-w-0 space-y-8">
      {html ? (
        <div className="min-w-0 max-w-full overflow-x-auto rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-primary">
            <Wrench aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t("product.tabFunctions", "Functions")}</span>
          </div>
          <div
            className="prose max-w-none break-words text-start text-foreground/85 dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      ) : <p className="text-muted-foreground">{t("product.noDescription")}</p>}
      {woo.images.length > 0 && <EculiteImagesPanel woo={woo} onZoom={onZoom} />}
    </div>
  );
}

/** Compatibility claims come only from this product's editorial attributes, never a fixed brand list. */
export function EngineDanceCompatibleBrandsPanel({ woo, onZoom }: PanelProps) {
  const { t } = useLocale();
  const attributes = woo.attributes.filter((attribute) =>
    /^(?:Main Compatible Brands?|Compatible Brands|Supported Brands)$/i.test(attribute.name.trim()),
  );
  return (
    <div className="min-w-0 space-y-8">
      <div className="flex items-center gap-2 text-sm font-semibold text-primary">
        <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span>{t("product.tabCompatibleBrands", "Compatible Brands")}</span>
      </div>
      {attributes.length > 0 ? (
        <ul className="flex flex-wrap gap-3">
          {attributes.flatMap((attribute) => attribute.options).map((item, index) => (
            <li key={`${index}-${item}`} className="max-w-full whitespace-pre-line break-words rounded-lg border border-border bg-secondary px-4 py-3 text-sm font-semibold text-foreground">
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">{t("product.noCompatibleBrands", "No compatible brands list provided.")}</p>
      )}
      {woo.images.length > 0 && <EculiteImagesPanel woo={woo} onZoom={onZoom} />}
    </div>
  );
}