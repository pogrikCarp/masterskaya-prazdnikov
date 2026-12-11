import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { isAuthenticated } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getNewYearSettings } from "@/features/new-year/server";
import { NEW_YEAR_KEY, NEW_YEAR_PATH } from "@/features/new-year/types";
import {
  assertPublishable,
  parseNewYearContent,
  parseRevision,
  SeasonalInputError,
} from "@/features/new-year/validation";

const json = (value: unknown, status = 200) =>
  NextResponse.json(value, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

export async function GET() {
  if (!(await isAuthenticated()))
    return json({ error: "Требуется вход в админку" }, 401);
  try {
    const [settings, animators] = await Promise.all([
      getNewYearSettings(),
      prisma.animator.findMany({
        select: { id: true, name: true, imageUrl: true, active: true },
        orderBy: { name: "asc" },
      }),
    ]);
    return json({ ...settings, animators });
  } catch {
    return json(
      {
        error:
          "Не удалось загрузить новогодний модуль. Проверьте подключение к базе и миграции.",
      },
      503,
    );
  }
}

async function save(request: Request, toggle: boolean) {
  if (!(await isAuthenticated()))
    return json({ error: "Требуется вход в админку" }, 401);
  const origin = request.headers.get("origin");
  // Next.js может формировать request.url с внутренним localhost за прокси.
  // Host отражает адрес, на который браузер действительно отправил запрос.
  if (origin) {
    let originHost: string;
    try {
      originHost = new URL(origin).host;
    } catch {
      return json({ error: "Недопустимый источник запроса" }, 403);
    }
    if (
      originHost !== (request.headers.get("host") ?? new URL(request.url).host)
    )
      return json({ error: "Недопустимый источник запроса" }, 403);
  }
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > 150000)
      return json({ error: "Содержимое слишком большое" }, 413);
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      throw new SeasonalInputError("Неверный формат запроса");
    }
    if (!data || typeof data !== "object" || Array.isArray(data))
      throw new SeasonalInputError("Неверный формат запроса");
    const revision = parseRevision(data.revision);
    const current = await getNewYearSettings();
    if (current.revision !== revision)
      return json(
        {
          error: "Настройки уже изменились. Обновите данные перед сохранением.",
        },
        409,
      );
    if (toggle && typeof data.enabled !== "boolean")
      throw new SeasonalInputError("Укажите состояние модуля");
    const content = toggle
      ? current.content
      : parseNewYearContent(data.content);
    const enabled = toggle ? (data.enabled as boolean) : current.enabled;
    if (enabled) assertPublishable(content);
    const ids = [
      ...new Set(
        [...content.characters, ...content.costumes].flatMap((item) =>
          item.animatorId === null ? [] : [item.animatorId],
        ),
      ),
    ];
    if (!toggle && ids.length) {
      const count = await prisma.animator.count({ where: { id: { in: ids } } });
      if (count !== ids.length)
        throw new SeasonalInputError(
          "Связанный персонаж удалён. Выберите другую запись каталога или отдельную фотографию.",
        );
    }
    // Revision защищает правки двух открытых админок от молчаливого перезаписывания.
    const stored =
      revision === 0
        ? await prisma.seasonalModule.create({
            data: {
              key: NEW_YEAR_KEY,
              enabled,
              content: content as unknown as Prisma.InputJsonValue,
            },
          })
        : await prisma.seasonalModule.update({
            where: { key: NEW_YEAR_KEY, revision },
            data: {
              enabled,
              ...(!toggle
                ? { content: content as unknown as Prisma.InputJsonValue }
                : {}),
              revision: { increment: 1 },
            },
          });
    revalidatePath("/");
    revalidatePath(NEW_YEAR_PATH);
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin/new-year/preview");
    return json({
      enabled: stored.enabled,
      revision: stored.revision,
      content: parseNewYearContent(stored.content),
    });
  } catch (error) {
    if (error instanceof SeasonalInputError)
      return json({ error: error.message }, 400);
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      ["P2002", "P2025"].includes(error.code)
    )
      return json(
        {
          error: "Настройки уже изменились. Обновите данные перед сохранением.",
        },
        409,
      );
    console.error(
      "Не удалось сохранить новогодний модуль:",
      error instanceof Error ? error.name : "Database error",
    );
    return json(
      { error: "Не удалось сохранить настройки. Повторите попытку." },
      500,
    );
  }
}

export const PUT = (request: Request) => save(request, false);
export const PATCH = (request: Request) => save(request, true);
