/** Filters, sorting and page of the products list, kept in the page address so Back restores them. */
export interface CatalogSearch {
  search?: string;
  category?: string;
  brand?: string;
  price?: string;
  inStock?: boolean;
  onSale?: boolean;
  sort?: string;
  page?: number;
}

const text = (value: unknown): string | undefined => {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
};

/** Keeps only valid, non-default values, so a plain /products address always means the full list. */
export function parseCatalogSearch(raw: Record<string, unknown>): CatalogSearch {
  const result: CatalogSearch = {};
  for (const key of ["search", "category", "brand", "price"] as const) {
    const value = text(raw[key]);
    if (value) result[key] = value;
  }
  const sort = text(raw["sort"]);
  if (sort && sort !== "featured") result.sort = sort;
  if (raw["inStock"] === true) result.inStock = true;
  if (raw["onSale"] === true) result.onSale = true;
  const page = raw["page"];
  if (typeof page === "number" && Number.isInteger(page) && page > 1) result.page = page;
  return result;
}
