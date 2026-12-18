import { MagicDescriptionPanel, MagicListPanel, MagicCompatibilityPanel } from "@/components/site/MagicMotorsportPanels";
import { magicContent, MAGIC_ATTRIBUTES } from "@/lib/magic-motorsport";
import { AutoveiFunctionsPanel, AutoveiEcuPanel, AutoveiLicensesPanel } from "@/components/site/AutoveiProductPanels";
import { EngineDanceFeaturesPanel, EngineDanceMediaPanel } from "@/components/site/EngineDancePanels";
import { engineDanceContent, ENGINE_DANCE_ATTRIBUTES } from "@/lib/engine-dance";
import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Share2,
  MessageSquare,
  ShoppingCart,
  Check,
  ZoomIn,
  Truck,
  ShieldCheck,
  RotateCcw,
  Headphones,
} from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ProductCard } from "@/components/site/ProductCard";
import { SectionHeader } from "@/components/site/CategoryShowcase";
import { useCart } from "@/components/site/CartProvider";
import { toast } from "sonner";
import { getProduct, getRelatedProducts } from "@/lib/woo/products.functions";
import { wooToDisplay } from "@/lib/woo/adapter";
import { CATEGORY_META } from "@/data/products";
import type { WooProduct } from "@/lib/woo/types";
import { pushRecentlyViewed } from "@/lib/recently-viewed";
import { seoToMeta, seoToLinks, seoToScripts } from "@/lib/seo";
import { Money, Percent, Num } from "@/components/site/Money";
import { useLocale } from "@/i18n/LocaleProvider";
import { useWishlist } from "@/hooks/use-wishlist";
import { Button } from "@/components/ui/button";
import { EculiteDescriptionPanel, EculiteImagesPanel } from "@/components/site/EculiteProductPanels";
import { getProductTabIds, type ProductTabId } from "@/lib/product-tabs";

export const Route = createFileRoute("/{-$lang}/products/$productId")({
  loader: ({ params, context }) =>
    context.queryClient.ensureQueryData({
      queryKey: ["wc-product", params.productId],
      queryFn: () => getProduct({ data: { idOrSlug: params.productId } }),
      staleTime: 60_000,
    }),
  head: ({ loaderData }) => {
    const woo = loaderData as WooProduct | null | undefined;
    if (!woo)
      return {
        meta: seoToMeta(undefined, {
          title: "Product unavailable — ADL Automotive",
          description: "This automotive product is currently unavailable. Browse the ADL Automotive catalog.",
        }),
      };
    const fallback = {
      title: `${woo.name} — ADL Automotive`,
      description:
        woo.short_description?.replace(/<[^>]+>/g, "").trim() ||
        woo.description?.replace(/<[^>]+>/g, "").trim() ||
        undefined,
      image: woo.images[0]?.src,
    };
    return {
      meta: seoToMeta(woo.seo, fallback),
      links: seoToLinks(woo.seo),
      scripts: seoToScripts(woo.seo),
    };
  },
  notFoundComponent: NotFoundView,
  errorComponent: ({ error }) => (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <p role="alert">{error instanceof Error ? error.message : "Unable to load product."}</p>
    </div>
  ),
  component: ProductDetailPage,
});

function NotFoundView() {
  // t() inside functional component; simple English fallback fine here
  return (
    <div className="grid min-h-screen place-items-center bg-secondary px-4 text-center">
      <div>
        <h1 className="text-3xl font-bold">Product not found</h1>
        <p className="mt-2 text-muted-foreground">The product you are looking for is unavailable.</p>
        <Link
          to="/{-$lang}/products"
          search={{}}
          className="mt-6 inline-flex rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
        >
          Browse all products
        </Link>
      </div>
    </div>
  );
}

function ProductDetailPage() {
  const { productId } = Route.useParams();
  const { addItem } = useCart();
  const { t } = useLocale();
  const initialProduct = Route.useLoaderData();
  const productQuery = useQuery({
    queryKey: ["wc-product", productId],
    queryFn: () => getProduct({ data: { idOrSlug: productId } }),
    staleTime: 60_000,
    initialData: initialProduct,
  });

  const woo = productQuery.data ?? null;

  // Find the COVERAGE attribute (case-insensitive), if present
  const coverageAttr = woo?.attributes.find((a) => a.name?.trim().toLowerCase() === "coverage");
  const coverageText = coverageAttr?.options?.[0]?.trim() || "";

  const hasCoverage = !!coverageText;
  const hasDownloads = !!(woo?.downloads && woo.downloads.length > 0);

  const tabLabels: Record<ProductTabId, string> = {
    features: t("product.tabDescription"),
    specs: t("product.tabSpecs"),
    description: t("product.tabEculiteDescription"),
    images: t("product.tabImages"),
    coverage: t("product.tabCoverage"),
    downloads: t("product.tabDownloads"),
    functions: t("product.tabFunctions"),
    supportedEcu: t("product.tabSupportedEcu"),
    licensesKit: t("product.tabLicensesKit"),
    insideKit: t("product.tabInsideKit", "Inside the kit"),
    ecuAndBrands: t("product.tabEcuAndBrands", "Compatible ECUs and brands"),
    warranty: t("product.tabWarranty", "Warranty & updates"),
    compatibleBrands: t("product.tabCompatibleBrands", "Compatible Brands"),
  };

  const isCableOrAccessory = Boolean(
    woo?.categories?.some((c) => /cable|connector|access/i.test(c.slug || c.name)) ||
    /cable|adapter/i.test(woo?.name || ""),
  );

  const isMagicMotorsport = /magic\s*motor\s*sports?/i.test(woo?.brand?.trim() || "");
  const magic = isMagicMotorsport && woo ? magicContent(woo) : null;

  const isEngineDance = /engine\s*dance/i.test(woo?.brand?.trim() || "");
  const engineDance = isEngineDance && woo ? engineDanceContent(woo) : null;
  const tabIds = getProductTabIds(woo?.brand, {
    hasCoverage,
    hasDownloads,
    hasEcu: magic
      ? magic.ecu.length > 0
      : Boolean(
          woo?.attributes?.some((a) => /compatib|ecu/i.test(a.name)) || /ECU compatibility/i.test(woo?.description || ""),
        ),
    hasLicenses: Boolean(woo?.attributes?.some((a) => /license/i.test(a.name))),
    hasInsideKit: Boolean(magic && magic.insideKit.length > 0),
    hasCompatibleBrands: Boolean((engineDance?.compatibleBrands.length ?? 0) > 0 || (magic?.brands.length ?? 0) > 0),
    hasFeatures: Boolean(engineDance?.descriptionHtml || (magic && magic.features.length > 0)),
    hasFunctions: Boolean(engineDance && engineDance.functions.length > 0),
    hasSpecs: Boolean(engineDance?.hasSpecs),
    hasDescription: Boolean(magic?.descriptionHtml),
    hasWarranty: Boolean(magic && magic.warranty.length > 0),
    isCableOrAccessory,
  });

  const TABS = tabIds.map((id) => ({ id, label: tabLabels[id] }));
  useEffect(() => {
    if (woo?.id) pushRecentlyViewed(woo.id);
  }, [woo?.id]);
  const product = useMemo(() => (woo ? wooToDisplay(woo) : null), [woo]);

  const relatedQuery = useQuery({
    queryKey: ["wc-related", woo?.id],
    queryFn: () => (woo?.id ? getRelatedProducts({ data: { productId: woo.id, limit: 4 } }) : Promise.resolve([])),
    enabled: !!woo?.id,
  });

  const [imageIndex, setImageIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [selectedTab, setTab] = useState<ProductTabId | null>(null);
  const tab = TABS.find((item) => item.id === selectedTab)?.id ?? TABS[0]?.id;
  const [zoomOpen, setZoomOpen] = useState(false);
  // An image opened from a tab that is not part of the product gallery.
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);
  const closeZoom = () => {
    setZoomOpen(false);
    setZoomSrc(null);
  };
  const { has: hasWish, toggle: toggleWish } = useWishlist();

  useEffect(() => {
    setTab(null);
    setImageIndex(0);
    setZoomOpen(false);
    setZoomSrc(null);
  }, [productId]);

  if (productQuery.isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container-px mx-auto max-w-[1400px] py-24 text-center text-sm text-muted-foreground">
          {t("product.loading")}
        </div>
        <Footer />
      </div>
    );
  }

  if (!product || !woo) return <NotFoundView />;

  const gallery = woo.images.length > 0 ? woo.images.map((i) => i.src) : [product.image];
  const safeIndex = Math.min(imageIndex, gallery.length - 1);

  const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;

  const handleAdd = () => {
    addItem(
      {
        productId: woo.id,
        slug: product.id,
        name: product.name,
        image: product.image,
        price: product.price,
        brand: product.brand,
      },
      qty,
    );
    toast.success(`${product.name} added to cart`);
  };

  const related = (relatedQuery.data ?? []).map(wooToDisplay);
  const categoryLabel = woo.categories[0]?.name ?? CATEGORY_META[product.category].label;
  const wished = hasWish(woo.id);

  const handleWishlist = () => {
    toggleWish(woo.id);
    toast.success(wished ? "Removed from wishlist" : "Added to wishlist");
  };

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const nav = typeof navigator !== "undefined" ? navigator : undefined;
    if (nav?.share) {
      try {
        await nav.share({ title: product.name, url });
        return;
      } catch (err) {
        if ((err as DOMException)?.name === "AbortError") return;
        // fall through to clipboard fallback
      }
    }
    try {
      if (nav?.clipboard?.writeText) {
        await nav.clipboard.writeText(url);
      } else {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Unable to share link");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="border-b border-border bg-secondary">
        <div className="container-px mx-auto max-w-[1400px] py-4">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
              <li>
                <Link to="/{-$lang}" className="hover:text-primary">
                  {t("common.home")}
                </Link>
              </li>
              <li>
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li>
                <Link to="/{-$lang}/products" search={{}} className="hover:text-primary">
                  {t("nav.products")}
                </Link>
              </li>
              <li>
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li>
                {woo.categories[0] ? (
                  <Link
                    to="/{-$lang}/products"
                    search={{ category: String(woo.categories[0].id) }}
                    className="hover:text-primary"
                  >
                    {categoryLabel}
                  </Link>
                ) : (
                  <span className="text-muted-foreground">{categoryLabel}</span>
                )}
              </li>
              <li>
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li className="line-clamp-1 max-w-xs font-medium text-foreground">{product.name}</li>
            </ol>
          </nav>
        </div>
      </div>

      <main className="container-px mx-auto max-w-[1400px] py-10">
        <section className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_460px] xl:grid-cols-[minmax(0,1.15fr)_500px] xl:gap-14">
          <div className="grid gap-4 sm:grid-cols-[88px_1fr]">
            <div className="order-2 flex gap-3 overflow-x-auto sm:order-1 sm:flex-col sm:overflow-visible">
              {gallery.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setImageIndex(i)}
                  aria-label={`View image ${i + 1}`}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-secondary transition-colors ${
                    i === safeIndex ? "border-primary" : "border-border hover:border-primary/50"
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom image"
              className="group relative order-1 aspect-square w-full overflow-hidden rounded-xl border border-border bg-secondary sm:order-2 cursor-zoom-in"
            >
              <img
                src={gallery[safeIndex]}
                alt={product.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute start-4 top-4 flex flex-col gap-2">
                {product.badge === "new" && (
                  <span className="rounded-full bg-[var(--accent-blue)] px-3 py-1 text-xs font-semibold text-white">
                    {t("product.new")}
                  </span>
                )}
                {discount > 0 && (
                  <span className="rounded-full bg-destructive px-3 py-1 text-xs font-semibold text-white">
                    <Percent value={discount} sign="-" /> {t("product.off")}
                  </span>
                )}
              </div>
              <div className="absolute end-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-foreground shadow-sm">
                <ZoomIn className="h-4 w-4" />
              </div>
            </button>
          </div>

          <div className="flex flex-col">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--accent-blue)]">
              {product.brand} · {categoryLabel}
            </p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-foreground md:text-4xl">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <span className="text-muted-foreground">
                {t("product.sku")}:{" "}
                <span className="font-medium text-foreground">
                  <Num>{product.sku}</Num>
                </span>
              </span>
              <span
                className={`inline-flex items-center gap-1.5 font-medium ${product.inStock ? "text-emerald-600" : "text-destructive"}`}
              >
                <Check className="h-4 w-4" /> {product.inStock ? t("product.inStock") : t("product.outOfStock")}
              </span>
            </div>

            {woo.short_description ? (
              <div
                className="prose prose-sm mt-5 max-w-none text-muted-foreground [&_p]:mb-2 [&_p]:leading-relaxed [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-0.5 [&_strong]:font-semibold [&_strong]:text-foreground [&_b]:font-semibold [&_b]:text-foreground"
                dangerouslySetInnerHTML={{ __html: woo.short_description }}
              />
            ) : product.description ? (
              <p className="mt-5 text-base leading-relaxed text-muted-foreground">{product.description}</p>
            ) : null}

            <div className="mt-6 rounded-xl border border-border bg-secondary p-6">
              <div className="flex flex-wrap items-end gap-3">
                <Money usd={product.price} className="text-4xl font-extrabold text-primary" />
                {product.oldPrice && (
                  <>
                    <Money usd={product.oldPrice} strike className="text-lg text-muted-foreground" />
                    <span className="rounded-md bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">
                      {t("product.save")} <Money usd={product.oldPrice - product.price} />
                    </span>
                  </>
                )}
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">{t("product.vatIncluded")}</p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="inline-flex h-12 items-center rounded-md border border-border bg-white">
                  <button
                    aria-label={t("product.decrease")}
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="grid h-full w-11 place-items-center text-muted-foreground hover:text-primary"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    aria-label={t("product.quantity")}
                    type="number"
                    min={1}
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                    className="h-full w-12 border-x border-border bg-transparent text-center text-sm font-semibold outline-none"
                  />
                  <button
                    aria-label={t("product.increase")}
                    onClick={() => setQty((q) => q + 1)}
                    className="grid h-full w-11 place-items-center text-muted-foreground hover:text-primary"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <button
                  onClick={handleAdd}
                  disabled={!product.inStock}
                  className="inline-flex h-12 flex-1 min-w-[200px] items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {product.inStock ? t("product.addToCart") : t("product.outOfStock")}
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleWishlist}
                  className={`inline-flex h-11 flex-1 min-w-[160px] items-center justify-center gap-2 rounded-md border bg-white text-sm font-semibold transition-colors hover:border-primary hover:text-primary ${wished ? "border-primary text-primary" : "border-border"}`}
                >
                  <Heart className={`h-4 w-4 ${wished ? "fill-current" : ""}`} />{" "}
                  {wished ? t("product.addToWishlist") + " ✓" : t("product.addToWishlist")}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex h-11 flex-1 min-w-[160px] items-center justify-center gap-2 rounded-md border border-border bg-white text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
                >
                  <Share2 className="h-4 w-4" /> {t("product.share")}
                </button>
                <Link
                  to="/{-$lang}/contact"
                  search={{ product: product.name, sku: product.sku || undefined }}
                  className="inline-flex h-11 flex-1 min-w-[160px] items-center justify-center gap-2 rounded-md border border-border bg-white text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
                >
                  <MessageSquare className="h-4 w-4" /> {t("product.enquire", "Enquire")}
                </Link>
              </div>
            </div>

            <ul className="mt-6 grid grid-cols-2 gap-3 text-sm">
              {[
                { icon: Truck, label: t("product.features.shipping") },
                { icon: ShieldCheck, label: t("product.features.genuine") },
                { icon: RotateCcw, label: t("product.features.returns") },
                { icon: Headphones, label: t("product.features.support") },
              ].map((f) => (
                <li
                  key={f.label}
                  className="flex items-center gap-2.5 rounded-md border border-border bg-white px-3 py-2.5"
                >
                  <f.icon className="h-4 w-4 shrink-0 text-primary" />
                  <span className="text-foreground/80">{f.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {TABS.length > 0 && (
        <section className="mt-16">
          <div className="border-b border-border">
            <div className="flex flex-wrap gap-1">
              {TABS.map((t) => (
                <Button
                  key={t.id}
                  variant="ghost"
                  onClick={() => setTab(t.id)}
                  aria-pressed={tab === t.id}
                  className={`relative h-auto rounded-none px-5 py-3 text-sm font-semibold transition-colors ${tab === t.id ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {t.label}
                  {tab === t.id && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" />}
                </Button>
              ))}
            </div>
          </div>
          <div className="py-8">
            {tab === "description" &&
              (magic ? <MagicDescriptionPanel html={magic.descriptionHtml} /> : <EculiteDescriptionPanel woo={woo} />)}
            {tab === "images" && (
              <EculiteImagesPanel
                woo={woo}
                onZoom={(index) => {
                  setImageIndex(index);
                  setZoomOpen(true);
                }}
              />
            )}
            {tab === "features" &&
              (engineDance ? (
                <EngineDanceFeaturesPanel descriptionHtml={engineDance.descriptionHtml} />
              ) : magic ? (
                <MagicListPanel kind="features" items={magic.features} label={tabLabels.features} />
              ) : (
                <FeaturesPanel woo={woo} />
              ))}
            {tab === "specs" && (
              <SpecsPanel woo={woo} exclude={engineDance ? Object.values(ENGINE_DANCE_ATTRIBUTES) : magic ? Object.values(MAGIC_ATTRIBUTES) : undefined} />
            )}
            {tab === "coverage" && hasCoverage && <CoveragePanel text={coverageText} />}
            {tab === "downloads" && hasDownloads && <DownloadsPanel downloads={woo.downloads} />}
            {tab === "functions" &&
              (engineDance ? (
                <EngineDanceMediaPanel
                  entries={engineDance.functions}
                  label={tabLabels.functions}
                  textStyle="cards"
                  onZoom={setZoomSrc}
                />
              ) : (
                <AutoveiFunctionsPanel woo={woo} />
              ))}
            {tab === "supportedEcu" && <AutoveiEcuPanel woo={woo} />}
            {tab === "licensesKit" && <AutoveiLicensesPanel woo={woo} />}
            {tab === "insideKit" && magic && (
              <MagicListPanel kind="insideKit" items={magic.insideKit} label={tabLabels.insideKit} />
            )}
            {tab === "warranty" && magic && (
              <MagicListPanel kind="warranty" items={magic.warranty} label={tabLabels.warranty} />
            )}
            {tab === "ecuAndBrands" && magic && <MagicCompatibilityPanel ecu={magic.ecu} brands={magic.brands} />}
            {tab === "compatibleBrands" &&
              (engineDance ? (
                <EngineDanceMediaPanel
                  entries={engineDance.compatibleBrands}
                  label={tabLabels.compatibleBrands}
                  textStyle="chips"
                  onZoom={setZoomSrc}
                />
              ) : null)}
          </div>
        </section>
        )}

        <section className="mt-16">
          <SectionHeader
            eyebrow={t("product.relatedEyebrow")}
            title={t("product.relatedTitle")}
            action={
              <Link to="/{-$lang}/products" search={{}} className="text-sm font-semibold text-primary hover:underline">
                {t("common.viewAllArrow")}
              </Link>
            }
          />
          {related.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">{t("product.noRelated")}</p>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
      {(zoomOpen || zoomSrc) && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-black/85 p-4"
          onClick={closeZoom}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            aria-label="Close"
            onClick={closeZoom}
            className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-black"
          >
            ✕
          </button>
          <img
            src={zoomSrc ?? gallery[safeIndex]}
            alt={product.name}
            className="max-h-[90vh] max-w-[95vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

function FeaturesPanel({ woo }: { woo: WooProduct }) {
  const html = woo.description || woo.short_description;
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
      <div
        className="wp-content min-w-0 text-start text-foreground/85"
        dangerouslySetInnerHTML={{ __html: html || "<p>No description provided.</p>" }}
      />
      <aside className="h-fit rounded-xl border border-border bg-secondary p-6">
        <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">Quick facts</h4>
        <ul className="mt-3 space-y-2 text-sm text-foreground/80">
          <li>
            • SKU: <span className="font-medium text-foreground">{woo.sku}</span>
          </li>
          {woo.brand && (
            <li>
              • Brand: <span className="font-medium text-foreground">{woo.brand}</span>
            </li>
          )}
          <li>
            • Total sales: <span className="font-medium text-foreground">{woo.total_sales}</span>
          </li>
          <li>
            • Stock: <span className="font-medium text-foreground">{woo.stock_status}</span>
          </li>
        </ul>
      </aside>
    </div>
  );
}

function SpecsPanel({ woo, exclude }: { woo: WooProduct; exclude?: RegExp[] | undefined }) {
  const rows: Array<[string, string]> = [
    ["SKU", woo.sku || "—"],
    ["Brand", woo.brand ?? "—"],
  ];
  // Add every WooCommerce attribute except Coverage (shown in its own tab).
  for (const attr of woo.attributes ?? []) {
    const name = attr.name?.trim();
    if (!name) continue;
    if (name.toLowerCase() === "coverage") continue;
    if (exclude?.some((pattern) => pattern.test(name))) continue;
    const value = (attr.options ?? []).filter(Boolean).join(", ").trim();
    if (!value) continue;
    rows.push([name, value]);
  }
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <table className="w-full text-sm">
        <tbody>
          {rows.map((row, i) => (
            <tr key={`${row[0]}-${i}`} className={i % 2 === 0 ? "bg-secondary" : "bg-white"}>
              <th scope="row" className="w-1/3 px-5 py-3.5 text-start font-semibold text-foreground">
                {row[0]}
              </th>
              <td className="px-5 py-3.5 text-foreground/80">{row[1]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CoveragePanel({ text }: { text: string }) {
  return (
    <div className="prose prose-slate max-w-none rounded-xl border border-border bg-secondary p-6 text-foreground/85">
      <p className="whitespace-pre-line leading-relaxed">{text}</p>
    </div>
  );
}

function DownloadsPanel({ downloads }: { downloads: WooProduct["downloads"] }) {
  const [selectedId, setSelectedId] = useState(downloads[0]?.id ?? "");
  const selected = downloads.find((d) => d.id === selectedId) ?? downloads[0];

  return (
    <div className="max-w-md rounded-xl border border-border bg-secondary p-6">
      <label htmlFor="download-select" className="mb-2 block text-sm font-semibold text-foreground">
        Select a file
      </label>
      <select
        id="download-select"
        value={selectedId}
        onChange={(e) => setSelectedId(e.target.value)}
        className="w-full rounded-md border border-border bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
      >
        {downloads.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </select>

      {selected && (
        <a
          href={selected.file}
          target="_blank"
          rel="noopener noreferrer"
          download
          className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Download {selected.name}
        </a>
      )}
    </div>
  );
}
