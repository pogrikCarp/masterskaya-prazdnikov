import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { isAuthenticated } from "@/lib/auth";
import prisma from "@/lib/prisma";
import SiteShell from "@/app/site/components/SiteShell";
import NewYearLanding from "@/features/new-year/NewYearLanding";
import { getNewYearSettings } from "@/features/new-year/server";
import { resolveNewYearContent } from "@/features/new-year/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Предпросмотр новогоднего модуля",
  robots: { index: false, follow: false },
};

export default async function NewYearPreview() {
  if (!(await isAuthenticated())) redirect("/admin");
  const settings = await getNewYearSettings();
  const animators = await prisma.animator.findMany({
    select: { id: true, name: true, imageUrl: true, active: true },
  });
  return (
    <>
      <div className="relative z-50 bg-amber-50 px-4 py-3 text-center text-sm text-amber-950">
        Предпросмотр сохранённого содержимого · Модуль{" "}
        {settings.enabled ? "включён" : "выключен"}.{" "}
        <Link href="/admin" className="font-semibold underline">
          Вернуться в админку
        </Link>
      </div>
      <SiteShell>
        <NewYearLanding
          content={resolveNewYearContent(settings.content, animators)}
        />
      </SiteShell>
    </>
  );
}
