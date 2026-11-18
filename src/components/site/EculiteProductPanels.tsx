import { ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/i18n/LocaleProvider";
import type { WooProduct } from "@/lib/woo/types";

export function EculiteDescriptionPanel({ woo }: { woo: WooProduct }) {
  const { t } = useLocale();
  const html = woo.description || woo.short_description;
  return html ? (
    <div className="eculite-description min-w-0 max-w-full overflow-x-auto text-start text-foreground" dangerouslySetInnerHTML={{ __html: html }} />
  ) : <p className="text-muted-foreground">{t("product.noDescription")}</p>;
}

export function EculiteImagesPanel({ woo, onZoom }: { woo: WooProduct; onZoom: (index: number) => void }) {
  const { t } = useLocale();
  if (!woo.images.length) return <p className="text-muted-foreground">{t("product.noImages")}</p>;
  return (
    <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {woo.images.map((image, index) => (
        <Button
          key={`${image.src}-${index}`}
          variant="outline"
          className="group relative h-auto w-full min-w-0 overflow-hidden p-3 cursor-zoom-in"
          onClick={() => onZoom(index)}
          aria-label={`${t("product.zoomImage")} — ${image.alt || woo.name} ${index + 1}`}
        >
          <img src={image.src} alt={image.alt || `${woo.name} — ${index + 1}`} loading="lazy" className="aspect-[4/3] w-full object-contain" />
          <span className="absolute end-3 top-3 rounded-md bg-background/90 p-2 text-primary"><ZoomIn /></span>
        </Button>
      ))}
    </div>
  );
}