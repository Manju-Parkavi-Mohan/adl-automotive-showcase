import { createFileRoute } from "@tanstack/react-router";
import { wcFetch } from "@/lib/woo/client.server";
import { adaptProduct, type RawWooProduct } from "@/lib/woo/types";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export const Route = createFileRoute("/api/public/featured-products")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const rawLimit = Number(url.searchParams.get("limit") ?? "8");
        const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.trunc(rawLimit), 1), 50) : 8;

        try {
          const res = await wcFetch<RawWooProduct[]>("/products", {
            query: { featured: true, per_page: limit, status: "publish", orderby: "date", order: "desc" },
          });
          const items = (res.data ?? []).map(adaptProduct).map((p) => ({
            id: p.id,
            slug: p.slug,
            sku: p.sku,
            name: p.name,
            short_description: p.short_description,
            price: p.price,
            regular_price: p.regular_price,
            sale_price: p.sale_price,
            on_sale: p.on_sale,
            in_stock: p.in_stock,
            stock_status: p.stock_status,
            brand: p.brand ?? null,
            categories: p.categories,
            image: p.images[0]?.src ?? null,
            images: p.images.map((i) => i.src),
            url: `https://adl.apaarr.com/product/${p.slug}`,
          }));

          return Response.json(
            { items, total: items.length },
            {
              headers: {
                ...CORS,
                "Cache-Control": "public, max-age=300, s-maxage=300",
              },
            },
          );
        } catch (err) {
          console.error("[featured-products] fetch failed", err);
          return Response.json({ error: "Unable to load featured products" }, { status: 502, headers: CORS });
        }
      },
    },
  },
});