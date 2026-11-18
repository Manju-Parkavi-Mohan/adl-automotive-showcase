export type ProductTabId = "features" | "specs" | "description" | "images" | "coverage" | "downloads";

/** Only the normalized Eculite brand receives the editorial tab layout. */
export function getProductTabIds(brand: string | undefined, hasCoverage: boolean, hasDownloads: boolean): ProductTabId[] {
  const tabs: ProductTabId[] = brand?.trim().toLowerCase() === "eculite"
    ? ["description", "images"]
    : ["features", "specs", ...(hasCoverage ? ["coverage" as const] : [])];
  if (hasDownloads) tabs.push("downloads");
  return tabs;
}