import { Cpu, FileKey, CheckCircle2 } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import type { WooProduct } from "@/lib/woo/types";

/**
 * 1. Functions Panel:
 * Renders the device features and capabilities with styled checklist typography.
 */
export function AutoveiFunctionsPanel({ woo }: { woo: WooProduct }) {
  const { t } = useLocale();
  const html = woo.description || woo.short_description;

  return html ? (
    <div className="min-w-0 max-w-full overflow-x-auto rounded-xl border border-border bg-card p-6 sm:p-8 shadow-xs">
      <div
        className="prose prose-slate max-w-none text-start break-words dark:prose-invert [&_ul]:space-y-2 [&_li]:marker:text-primary [&_b]:text-foreground [&_strong]:text-foreground"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  ) : (
    <p className="text-muted-foreground">{t("product.noDescription")}</p>
  );
}

/**
 * 2. Supported ECU Panel:
 * Parses systems (Engine, Gearbox, etc.) and renders ECUs as structured chip badges.
 */
export function AutoveiEcuPanel({ woo }: { woo: WooProduct }) {
  const { t } = useLocale();
  const rawValues = woo.attributes
    .filter((a) => /compatib|ecu/i.test(a.name.trim()))
    .flatMap((a) => a.options)
    .filter((v) => v.trim());

  if (!rawValues.length) {
    return <p className="text-muted-foreground">{t("product.noDescription")}</p>;
  }

  // Flatten lines from all ECU attribute options
  const lines = rawValues
    .flatMap((val) => val.split("\n"))
    .map((l) => l.trim())
    .filter((l) => l && !l.toLowerCase().startsWith("supported ecu"));

  return (
    <div className="space-y-4">
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        {lines.map((line, idx) => {
          // Check for "Category - item1, item2" pattern (e.g. "Engine - EDC7UC31, EDC17CV41")
          const hasSeparator = line.includes("-") || line.includes(":");
          if (hasSeparator) {
            const separator = line.includes("-") ? "-" : ":";
            const [category, itemsStr] = line.split(separator, 2);
            const items = (itemsStr || "")
              .split(",")
              .map((i) => i.trim())
              .filter(Boolean);

            return (
              <div
                key={`${idx}-${category}`}
                className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 text-start shadow-xs"
              >
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="rounded-lg bg-primary/10 p-2 text-primary">
                    <Cpu className="h-4 w-4" />
                  </div>
                  <h4 className="font-semibold text-foreground">{category?.trim()}</h4>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {items.map((ecu) => (
                    <span
                      key={ecu}
                      className="inline-flex items-center rounded-md border border-primary/20 bg-primary/5 px-2.5 py-1 text-xs font-medium text-primary"
                    >
                      {ecu}
                    </span>
                  ))}
                </div>
              </div>
            );
          }

          // Fallback for simple single lines
          return (
            <div
              key={`${idx}-${line}`}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-start text-sm shadow-xs"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
              <span className="text-foreground">{line}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface ParsedLicense {
  title: string;
  code?: string;
  description?: string;
}

/**
 * 3. Licenses in the Kit Panel:
 * Parses each license block (Title, SKU Code, Description) into Autovei's official table layout.
 */
export function AutoveiLicensesPanel({ woo }: { woo: WooProduct }) {
  const { t } = useLocale();
  const rawValues = woo.attributes
    .filter((a) => /license/i.test(a.name.trim()))
    .flatMap((a) => a.options)
    .filter((v) => v.trim());

  if (!rawValues.length) {
    return <p className="text-muted-foreground">{t("product.noDescription")}</p>;
  }

  // Parse license blocks
  const licenses: ParsedLicense[] = rawValues.map((val) => {
    const lines = val
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length >= 3) {
      return {
        title: lines[0] ?? "",
        code: lines[1] ?? "",
        description: lines.slice(2).join(" "),
      };
    }
    if (lines.length === 2) {
      // Check if second line is a part code (short alphanumeric like D2351S1021)
      const isCode = /^[A-Z0-9-]{4,15}$/i.test(lines[1] ?? "");
      return {
        title: lines[0] ?? "",
        code: isCode ? lines[1] : undefined,
        description: isCode ? undefined : lines[1],
      };
    }
    return {
      title: lines[0] ?? val,
    };
  });

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <div className="divide-y divide-border">
        {licenses.map((lic, idx) => (
          <div
            key={`${idx}-${lic.title}`}
            className="flex flex-col gap-3 p-4.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 hover:bg-muted/30 transition-colors"
          >
            {/* Title & Badge */}
            <div className="flex flex-wrap items-center gap-2.5 sm:w-1/3 shrink-0">
              <FileKey className="h-4 w-4 text-primary shrink-0" />
              <span className="font-semibold text-foreground text-sm">{lic.title}</span>
              {lic.code && (
                <span className="rounded-md border border-border bg-muted/80 px-2 py-0.5 font-mono text-xs font-medium text-muted-foreground">
                  {lic.code}
                </span>
              )}
            </div>

            {/* Description / Operations */}
            <div className="text-xs sm:text-sm text-muted-foreground sm:w-2/3 leading-relaxed">
              {lic.description || "Included with full read & write protocols."}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
