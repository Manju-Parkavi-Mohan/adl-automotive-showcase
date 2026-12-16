import { CheckCircle2 } from "lucide-react";
import type { EngineDanceEntry } from "@/lib/engine-dance";

type MediaPanelProps = {
  entries: EngineDanceEntry[];
  /** Used as the image description, e.g. "Functions". */
  label: string;
  onZoom: (src: string) => void;
  textStyle: "cards" | "chips";
};

function images(entries: EngineDanceEntry[]) {
  return entries.flatMap((entry) => (entry.kind === "image" ? [entry.src] : []));
}

function texts(entries: EngineDanceEntry[]) {
  return entries.flatMap((entry) => (entry.kind === "text" ? [entry.text] : []));
}

/** Features: the WordPress "Features" attribute as bullets, otherwise the product description as written. */
export function EngineDanceFeaturesPanel({ entries, descriptionHtml }: { entries: EngineDanceEntry[]; descriptionHtml: string }) {
  const items = texts(entries);
  if (items.length === 0) {
    return descriptionHtml ? (
      <div className="wp-content min-w-0 max-w-4xl text-start text-foreground/85" dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
    ) : null;
  }
  return (
    <ul className="max-w-4xl space-y-3">
      {items.map((item, index) => (
        <li key={`${index}-${item}`} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
          <CheckCircle2 aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-primary" />
          <span className="min-w-0 break-words text-base leading-relaxed text-foreground/85">{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Functions and Compatible brands: images and text exactly as entered in the WordPress attribute. */
export function EngineDanceMediaPanel({ entries, label, onZoom, textStyle }: MediaPanelProps) {
  const pictures = images(entries);
  const items = texts(entries);
  return (
    <div className="min-w-0 space-y-8">
      {pictures.length > 0 && (
        <div className={`grid gap-5 ${pictures.length > 1 ? "sm:grid-cols-2" : "max-w-4xl"}`}>
          {pictures.map((src, index) => (
            <button
              key={`${index}-${src}`}
              type="button"
              onClick={() => onZoom(src)}
              aria-label={`${label} ${index + 1}`}
              className="cursor-zoom-in overflow-hidden rounded-xl border border-border bg-card p-3 transition-colors hover:border-primary"
            >
              <img src={src} alt={`${label} ${index + 1}`} loading="lazy" className="h-auto w-full object-contain" />
            </button>
          ))}
        </div>
      )}
      {items.length > 0 &&
        (textStyle === "cards" ? (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, index) => (
              <li key={`${index}-${item}`} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-lg border border-border bg-card p-4">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="min-w-0 break-words text-sm font-medium text-foreground">{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="flex flex-wrap gap-3">
            {items.map((item, index) => (
              <li key={`${index}-${item}`} className="max-w-full break-words rounded-lg border border-primary/20 bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary">
                {item}
              </li>
            ))}
          </ul>
        ))}
    </div>
  );
}
