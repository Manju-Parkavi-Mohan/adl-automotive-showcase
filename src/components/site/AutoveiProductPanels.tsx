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
 * Gracefully splits individual licenses even when pasted as one big block into WooCommerce,
 * extracting the license title, part code (e.g. D2351S1021), and protocol descriptions.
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

  // Split raw text into distinct license chunks
  const allChunks: string[] = rawValues.flatMap((val) => {
    // Only split on "License " or the exact heading "Tokens for operations"
    const chunks = val.split(/(?=(?:License\s+|Tokens\s+for\s+operations))/i);
    return chunks.map((c) => c.trim()).filter(Boolean);
  });

  // Parse each license chunk into Title, Part Code, and Description
  const licenses: ParsedLicense[] = allChunks.map((chunk) => {
    // 1. Handle "Tokens for operations" specifically
    if (/^tokens\s+for\s+operations/i.test(chunk)) {
      return {
        title: "Tokens for operations",
        description:
          chunk.replace(/^tokens\s+for\s+operations\s*/i, "").trim() ||
          "Additional operations for tokens (price per operation)",
      };
    }

    // 2. Check for standard Autovei part code (e.g. D2351S1021, D2451S5010)
    const codeMatch = chunk.match(/\b(D\d{4}[A-Z]\d{4})\b/);
    if (codeMatch && codeMatch.index !== undefined) {
      const code = codeMatch[1];
      const title = chunk.slice(0, codeMatch.index).trim();
      const description = chunk.slice(codeMatch.index + code.length).trim();
      return { title: title || "License", code, description };
    }

    // 3. Diagnostics licenses without part codes (e.g. "License MB DIAG", "License MAN DIAG")
    const diagMatch = chunk.match(/^(License\s+[\w\s/.-]+?\s+DIAG)(.*)$/is);
    if (diagMatch) {
      return {
        title: diagMatch[1]?.trim() ?? chunk,
        description: diagMatch[2]?.trim() || undefined,
      };
    }

    // 4. Fallback: use first line as title, remainder as description
    const lines = chunk
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    return {
      title: lines[0] ?? chunk,
      description: lines.slice(1).join(" ") || undefined,
    };
  });

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <div className="divide-y divide-border">
        {licenses.map((lic, idx) => (
          <div
            key={`${idx}-${lic.title}`}
            className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 hover:bg-muted/30 transition-colors"
          >
            {/* Title & Part Code Badge */}
            <div className="flex flex-wrap items-center gap-2.5 sm:w-2/5 shrink-0">
              <FileKey className="h-4 w-4 text-primary shrink-0" />
              <span className="font-semibold text-foreground text-sm">{lic.title}</span>
              {lic.code && (
                <span className="rounded-md border border-primary/20 bg-primary/5 px-2 py-0.5 font-mono text-xs font-semibold text-primary">
                  {lic.code}
                </span>
              )}
            </div>

            {/* Description / Operations */}
            <div className="text-xs sm:text-sm text-muted-foreground sm:w-3/5 leading-relaxed">
              {lic.description || "Included in package with full read and write capabilities."}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
