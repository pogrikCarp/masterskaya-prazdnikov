import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteShell from "@/app/site/components/SiteShell";
import NewYearLanding from "@/features/new-year/NewYearLanding";
import { getPublicNewYear } from "@/features/new-year/server";
import { NEW_YEAR_PATH } from "@/features/new-year/types";

// Не держим опубликованную версию в ISR после отключения модуля.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublicNewYear();
  if (!content) return { robots: { index: false, follow: false } };
  return {
    title: `${content.bannerTitle} — Дед Мороз и Снегурочка`,
    description: content.bannerText,
    alternates: { canonical: NEW_YEAR_PATH },
    openGraph: {
      title: content.bannerTitle,
      description: content.bannerText,
      url: NEW_YEAR_PATH,
      images: [
        {
          url: content.heroImageUrl,
          alt: "Новогодний праздник с Мастерской праздника",
        },
      ],
    },
  };
}

export default async function NewYearPage() {
  const content = await getPublicNewYear();
  if (!content) notFound();
  return (
    <SiteShell>
      <NewYearLanding content={content} />
    </SiteShell>
  );
}
