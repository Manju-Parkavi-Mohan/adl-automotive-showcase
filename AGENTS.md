<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Product detail tab eligibility lives in `src/lib/product-tabs.ts`; keep brand-specific editorial panels separate from standard panels so other brands preserve their behavior. Content and gallery images remain managed in WooCommerce, not scraped at runtime.
- Magic Motorsport panels live in `src/components/site/MagicMotorsportPanels.tsx`, with client-safe parsing in `src/lib/magic-motorsport.ts`; split only recognized standalone headings and never invent compatibility or package contents, and a tab without data is omitted. `magicContent` is the single source for what each tab holds.
- Engine Dance panels live in `src/components/site/EngineDancePanels.tsx`, with client-safe parsing in `src/lib/engine-dance.ts`; tabs read only the product's own WooCommerce attributes (image links become images), and a tab without data is omitted rather than filled with built-in content.
- Pasted WooCommerce HTML is displayed inside the `.wp-content` class from `src/styles.css`, because the Tailwind typography plugin is not installed and `prose` classes have no effect.
