import { cache } from "react";
import { unstable_noStore as noStore } from "next/cache";
import prisma from "@/lib/prisma";
import { createNewYearDefaults } from "./defaults";
import { resolveNewYearContent } from "./content";
import { NEW_YEAR_KEY, type NewYearSettings } from "./types";
import { parseNewYearContent } from "./validation";

export const getNewYearSettings = cache(async (): Promise<NewYearSettings> => {
  noStore();
  const stored = await prisma.seasonalModule.findUnique({
    where: { key: NEW_YEAR_KEY },
  });
  if (stored)
    return {
      enabled: stored.enabled,
      revision: stored.revision,
      content: parseNewYearContent(stored.content),
    };
  const animators = await prisma.animator.findMany({
    select: { id: true, name: true, imageUrl: true, active: true },
    orderBy: { id: "asc" },
  });
  return {
    enabled: false,
    revision: 0,
    content: createNewYearDefaults(animators),
  };
});

export const getPublicNewYear = cache(async () => {
  noStore();
  try {
    const stored = await prisma.seasonalModule.findUnique({
      where: { key: NEW_YEAR_KEY },
    });
    // Не подставляем enabled=true при ошибке БД или отсутствии записи.
    if (!stored?.enabled) return null;
    const content = parseNewYearContent(stored.content);
    const ids = [...content.costumes, ...content.characters].flatMap((item) =>
      item.animatorId === null ? [] : [item.animatorId],
    );
    const animators = ids.length
      ? await prisma.animator.findMany({
          where: { id: { in: ids }, active: true },
          select: { id: true, name: true, imageUrl: true, active: true },
        })
      : [];
    return resolveNewYearContent(content, animators);
  } catch (error) {
    console.error(
      "Новогодний модуль временно недоступен:",
      error instanceof Error ? error.name : "Database error",
    );
    return null;
  }
});
