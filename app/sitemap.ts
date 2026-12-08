import type { MetadataRoute } from "next";
import { getSiteUrl } from "./site/content/seo";
import { getPublicNewYear } from "@/features/new-year/server";
import { NEW_YEAR_PATH } from "@/features/new-year/types";

export const dynamic = "force-dynamic";

const PUBLIC_PATHS = [
  "/",
  "/animators",
  "/shows",
  "/quests",
  "/workshops",
  "/services",
  "/gallery",
  "/privacy",
  "/personal-data-policy",
  "/personal-data-consent",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const lastModified = new Date();

  const entries: MetadataRoute.Sitemap = PUBLIC_PATHS.map((path) => ({
    url: path === "/" ? siteUrl : `${siteUrl}${path}`,
    lastModified,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
  if (await getPublicNewYear()) entries.push({ url: `${siteUrl}${NEW_YEAR_PATH}`, lastModified, changeFrequency: "weekly", priority: 0.8 });
  return entries;
}
