import type {
  NewYearContent,
  SeasonalCharacter,
  SeasonalPhoto,
  SeasonalPriceRow,
  SeasonalProgram,
} from "./types";

export class SeasonalInputError extends Error {}

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new SeasonalInputError("Неверный формат содержимого");
  return value as Record<string, unknown>;
}
function text(value: unknown, label: string, max = 300): string {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max)
    throw new SeasonalInputError(
      `${label}: заполните текст длиной до ${max} символов`,
    );
  return value.trim();
}
function flag(value: unknown): boolean {
  if (typeof value !== "boolean")
    throw new SeasonalInputError(
      "Состояние должно быть включено или выключено",
    );
  return value;
}
function id(value: unknown): string {
  if (typeof value !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(value))
    throw new SeasonalInputError("Неверный идентификатор карточки");
  return value;
}
export function mediaUrl(value: unknown): string {
  const url = text(value, "Фотография", 1000);
  // Только файлы самого сайта; произвольные URL, data: и протоколы не сохраняем.
  if (
    !/^\/(?:new-year-2027|api\/uploads|uploads)\/[a-zA-Z0-9_./%-]+$/.test(
      url,
    ) ||
    url.includes("..") ||
    /%(?:2e|2f|5c)/i.test(url)
  ) {
    throw new SeasonalInputError(
      "Выберите фотографию из каталога или загрузите файл на сайт",
    );
  }
  return url.replace(/^\/uploads\//, "/api/uploads/");
}
function list<T>(
  value: unknown,
  max: number,
  parse: (item: unknown) => T,
): T[] {
  if (!Array.isArray(value) || value.length > max)
    throw new SeasonalInputError(`В разделе допускается до ${max} элементов`);
  return value.map(parse);
}
function unique<T extends { id: string }>(items: T[]): T[] {
  if (new Set(items.map((item) => item.id)).size !== items.length)
    throw new SeasonalInputError(
      "Идентификаторы карточек не должны повторяться",
    );
  return items;
}
function character(value: unknown): SeasonalCharacter {
  const v = object(value);
  if (
    v.animatorId !== null &&
    (!Number.isSafeInteger(v.animatorId) || (v.animatorId as number) < 1)
  )
    throw new SeasonalInputError("Выберите персонажа из каталога");
  return {
    id: id(v.id),
    name: text(v.name, "Название героя", 100),
    imageUrl: mediaUrl(v.imageUrl),
    animatorId: v.animatorId as number | null,
    active: flag(v.active),
  };
}
function program(value: unknown): SeasonalProgram {
  const v = object(value);
  const items = list(v.items, 12, (item) =>
    typeof item === "string" && !item.trim()
      ? ""
      : text(item, "Пункт программы", 250),
  ).filter(Boolean);
  if (!items.length)
    throw new SeasonalInputError("Добавьте хотя бы один пункт программы");
  return {
    id: id(v.id),
    title: text(v.title, "Название программы", 100),
    duration: text(v.duration, "Длительность", 40),
    audience: text(v.audience, "Для кого программа", 250),
    items,
    featured: flag(v.featured),
    active: flag(v.active),
  };
}
function prices(value: unknown): [number, number, number] {
  if (
    !Array.isArray(value) ||
    value.length !== 3 ||
    value.some((n) => !Number.isSafeInteger(n) || n < 0 || n > 1000000)
  )
    throw new SeasonalInputError(
      "Укажите три целых неотрицательных цены до 1 000 000 ₽",
    );
  return [value[0], value[1], value[2]];
}
export function parseNewYearContent(value: unknown): NewYearContent {
  const v = object(value);
  return {
    bannerTitle: text(v.bannerTitle, "Заголовок плашки", 100),
    bannerText: text(v.bannerText, "Текст плашки", 200),
    bannerImageUrl: mediaUrl(v.bannerImageUrl),
    heroTitle: text(v.heroTitle, "Заголовок страницы", 180),
    heroSubtitle: text(v.heroSubtitle, "Подзаголовок", 250),
    heroImageUrl: mediaUrl(v.heroImageUrl),
    bookingImageUrl: mediaUrl(v.bookingImageUrl),
    programNote: text(v.programNote, "Примечание к программам", 600),
    priceNote: text(v.priceNote, "Примечание к ценам", 600),
    programs: unique(list(v.programs, 12, program)),
    costumes: unique(list(v.costumes, 12, character)),
    characters: unique(list(v.characters, 24, character)),
    gallery: unique(
      list<SeasonalPhoto>(v.gallery, 12, (value) => {
        const photo = object(value);
        return {
          id: id(photo.id),
          title: text(photo.title, "Описание фото", 180),
          imageUrl: mediaUrl(photo.imageUrl),
          active: flag(photo.active),
        };
      }),
    ),
    priceRows: unique(
      list<SeasonalPriceRow>(v.priceRows, 40, (value) => {
        const row = object(value);
        return {
          id: id(row.id),
          group: text(row.group, "Период", 100),
          label: text(row.label, "Дата или время", 100),
          one: prices(row.one),
          two: prices(row.two),
          active: flag(row.active),
        };
      }),
    ),
  };
}

export function assertPublishable(content: NewYearContent) {
  if (
    !content.programs.some((item) => item.active) ||
    !content.priceRows.some((item) => item.active)
  ) {
    throw new SeasonalInputError(
      "Перед включением добавьте хотя бы одну активную программу и строку цен",
    );
  }
}

export function parseRevision(value: unknown): number {
  if (!Number.isSafeInteger(value) || (value as number) < 0)
    throw new SeasonalInputError("Обновите настройки перед сохранением");
  return value as number;
}
