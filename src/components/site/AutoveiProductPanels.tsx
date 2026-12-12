import { useLocale } from "@/i18n/LocaleProvider";
import type { WooProduct } from "@/lib/woo/types";

export function AutoveiFunctionsPanel({ woo }: { woo: WooProduct }) {
  const { t } = useLocale();
  const html = woo.description || woo.short_description;
  return html ? (
    <div className="min-w-0 max-w-full overflow-x-auto rounded-xl border border-border bg-background p-6 sm:p-8">
      <div className="prose prose-slate max-w-none text-start break-words" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  ) : <p className="text-muted-foreground">{t("product.noDescription")}</p>;
}

function AttributePanel({ woo, pattern }: { woo: WooProduct; pattern: RegExp }) {
  const { t } = useLocale();
  const values = woo.attributes
    .filter((attribute) => pattern.test(attribute.name.trim()))
    .flatMap((attribute) => attribute.options)
    .filter((value) => value.trim());
  if (!values.length) return <p className="text-muted-foreground">{t("product.noDescription")}</p>;
  return (
    <ul className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {values.map((value, index) => (
        <li key={`${index}-${value}`} className="min-w-0 whitespace-pre-line break-words rounded-xl border border-border bg-background p-5 text-start text-sm leading-relaxed">
          {value}
        </li>
      ))}
    </ul>
  );
}

export function AutoveiEcuPanel({ woo }: { woo: WooProduct }) {
  return <AttributePanel woo={woo} pattern={/compatib|ecu/i} />;
}

export function AutoveiLicensesPanel({ woo }: { woo: WooProduct }) {
  return <AttributePanel woo={woo} pattern={/license/i} />;
}