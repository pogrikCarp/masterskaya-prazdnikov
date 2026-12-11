import type { Prisma } from "@prisma/client";
import prisma from "../../lib/prisma";
import { createNewYearDefaults } from "./defaults";
import { NEW_YEAR_KEY } from "./types";

/** Первый деплой утверждённой кампании. Повторные деплои не меняют настройки. */
export async function prepareNewYearModule() {
  const existing = await prisma.seasonalModule.findUnique({
    where: { key: NEW_YEAR_KEY },
  });
  if (existing) return existing;

  const animators = await prisma.animator.findMany({
    select: { id: true, name: true, imageUrl: true, active: true },
    orderBy: { id: "asc" },
  });
  return prisma.seasonalModule.upsert({
    where: { key: NEW_YEAR_KEY },
    update: {},
    create: {
      key: NEW_YEAR_KEY,
      enabled: true,
      content: createNewYearDefaults(
        animators,
      ) as unknown as Prisma.InputJsonValue,
    },
  });
}
