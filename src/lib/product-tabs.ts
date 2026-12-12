export type ProductTabId =
  | "features"
  | "specs"
  | "description"
  | "images"
  | "coverage"
  | "downloads"
  | "functions"
  | "supportedEcu"
  | "licensesKit";

interface TabOptions {
  hasCoverage?: boolean;
  hasDownloads?: boolean;
  hasEcu?: boolean;
  hasLicenses?: boolean;
}

/** Determines tabs based on brand and available data */
export function getProductTabIds(brand: string | undefined, options: TabOptions = {}): ProductTabId[] {
  const normalizedBrand = brand?.trim().toLowerCase() ?? "";

  // 1. Eculite: Description + Images
  if (normalizedBrand === "eculite") {
    const tabs: ProductTabId[] = ["description", "images"];
    if (options.hasDownloads) tabs.push("downloads");
    return tabs;
  }

  // 2. Autovei: Functions + Supported ECU + Licenses in the kit
  if (normalizedBrand === "autovei") {
    const tabs: ProductTabId[] = ["functions"];
    if (options.hasEcu !== false) tabs.push("supportedEcu");
    if (options.hasLicenses !== false) tabs.push("licensesKit");
    if (options.hasDownloads) tabs.push("downloads");
    return tabs;
  }

  // 3. Default for all other brands
  const tabs: ProductTabId[] = ["features", "specs"];
  if (options.hasCoverage) tabs.push("coverage");
  if (options.hasDownloads) tabs.push("downloads");
  return tabs;
}
