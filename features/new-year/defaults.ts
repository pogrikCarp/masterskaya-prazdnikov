import type { CatalogAnimator, NewYearContent } from "./types";

const asset = (name: string) => `/new-year-2027/${name}.webp`;

// Содержимое клиентского PDF. Неуточнённая последняя строка дат не публикуется.
export function createNewYearDefaults(
  animators: CatalogAnimator[] = [],
): NewYearContent {
  const content: NewYearContent = {
    bannerTitle: "Новогодние программы 2027",
    bannerText: "Дед Мороз, Снегурочка и праздник для всей семьи",
    bannerImageUrl: asset("costume-tsarskaya"),
    heroTitle: "Пусть сказка\nпостучится\nв вашу дверь",
    heroSubtitle: "Дед Мороз и Снегурочка\nс Мастерской праздника",
    heroImageUrl: asset("holiday-portrait"),
    bookingImageUrl: asset("holiday-children"),
    programNote:
      "Во всех программах — тематическое музыкальное сопровождение. Стоимость зависит от даты, времени, длительности и количества персонажей.",
    priceNote: "Если вашей даты нет в таблице, уточните стоимость у менеджера.",
    programs: [
      {
        id: "express",
        title: "Новый год к вам мчится",
        duration: "30 минут",
        audience: "Для малышей от 1,5 до 5 лет",
        featured: false,
        active: true,
        items: [
          "Торжественный выход героев под праздничную музыку",
          "Знакомство в мягкой игровой форме",
          "2–3 зимние игры и мини-конкурсы с реквизитом",
          "Новогодний хоровод вокруг ёлочки",
          "Стихи для Дедушки Мороза",
          "Вручение подарков и фотосессия",
        ],
      },
      {
        id: "fairytale",
        title: "Новогодняя сказка",
        duration: "1 час",
        audience: "Для 1–5 детей от 5 до 10 лет или небольшой компании друзей",
        featured: true,
        active: true,
        items: [
          "Приключение с важной новогодней миссией",
          "Эстафеты, музыкальные баттлы, загадки и игры на смекалку",
          "Снежки, волшебный посох и «ледяной» туннель",
          "Зажжение огоньков, хоровод и танцы",
          "Время для творческого номера каждого ребёнка",
          "Вручение подарков и фото с гостями",
        ],
      },
      {
        id: "adventure",
        title: "Праздник к вам приходит",
        duration: "1,5 часа",
        audience:
          "Для большой компании, загородного дома, кафе или детского сада",
        featured: false,
        active: true,
        items: [
          "Новогодний квест со спасением праздника",
          "Двойной блок игр и эстафет",
          "Семейные конкурсы и танцевальные баттлы",
          "Новогодняя мини-дискотека",
          "Огоньки на ёлке, хоровод и выступления детей",
          "Подарки и большая семейная фотосессия",
        ],
      },
    ],
    costumes: [
      {
        id: "tsarskaya",
        name: "Царская",
        imageUrl: asset("costume-tsarskaya"),
        animatorId: null,
        active: true,
      },
      {
        id: "miracle",
        name: "Новогоднее чудо",
        imageUrl: asset("costume-miracle"),
        animatorId: null,
        active: true,
      },
      {
        id: "winter",
        name: "Русская зима",
        imageUrl: asset("costume-winter"),
        animatorId: null,
        active: true,
      },
    ],
    characters: [
      {
        id: "grinch",
        name: "Гринч",
        imageUrl: asset("grinch"),
        animatorId: null,
        active: true,
      },
      {
        id: "olaf",
        name: "Снеговик Олаф",
        imageUrl: asset("snowman"),
        animatorId: null,
        active: true,
      },
      {
        id: "elf",
        name: "Эльф",
        imageUrl: asset("character-elf"),
        animatorId: null,
        active: true,
      },
      {
        id: "elsa",
        name: "Эльза",
        imageUrl: asset("character-elsa"),
        animatorId: null,
        active: true,
      },
      {
        id: "beauties",
        name: "Русские красавицы",
        imageUrl: asset("russian-beauties"),
        animatorId: null,
        active: true,
      },
      {
        id: "tiger",
        name: "Тигруля",
        imageUrl: asset("tiger"),
        animatorId: null,
        active: true,
      },
      {
        id: "mouse",
        name: "Мышка",
        imageUrl: asset("mouse"),
        animatorId: null,
        active: true,
      },
      {
        id: "modern",
        name: "Пара «Современные»",
        imageUrl: asset("modern-pair"),
        animatorId: null,
        active: true,
      },
    ],
    gallery: [
      {
        id: "family",
        title: "Семьи на новогоднем празднике",
        imageUrl: asset("holiday-family"),
        active: true,
      },
      {
        id: "circle",
        title: "Новогодний хоровод с Дедом Морозом и Снегурочкой",
        imageUrl: asset("holiday-circle"),
        active: true,
      },
      {
        id: "gifts",
        title: "Вручение подарков детям",
        imageUrl: asset("holiday-children"),
        active: true,
      },
    ],
    priceRows: [
      {
        id: "dec-1",
        group: "Декабрь 2026",
        label: "1–12 декабря",
        one: [6500, 8000, 9500],
        two: [10500, 12500, 15000],
        active: true,
      },
      {
        id: "dec-13",
        group: "Декабрь 2026",
        label: "13–19 декабря",
        one: [7500, 9500, 11000],
        two: [12000, 14000, 16000],
        active: true,
      },
      {
        id: "dec-20",
        group: "Декабрь 2026",
        label: "20–29 декабря",
        one: [9000, 11000, 12500],
        two: [13500, 15000, 17500],
        active: true,
      },
      {
        id: "dec-30",
        group: "Декабрь 2026",
        label: "30 декабря",
        one: [11000, 12500, 14500],
        two: [15000, 17500, 20000],
        active: true,
      },
      {
        id: "dec-31-am",
        group: "31 декабря 2026",
        label: "09:00–14:00",
        one: [13000, 15000, 17500],
        two: [19000, 21500, 24500],
        active: true,
      },
      {
        id: "dec-31-day",
        group: "31 декабря 2026",
        label: "14:00–18:00",
        one: [16000, 18000, 20500],
        two: [22000, 25000, 27000],
        active: true,
      },
      {
        id: "dec-31-evening",
        group: "31 декабря 2026",
        label: "18:00–22:00",
        one: [20000, 23000, 26000],
        two: [27000, 30000, 33000],
        active: true,
      },
      {
        id: "dec-31-night",
        group: "31 декабря 2026",
        label: "22:00–00:00",
        one: [22000, 25000, 28000],
        two: [29000, 32000, 35000],
        active: true,
      },
      {
        id: "jan-1",
        group: "Январские праздники",
        label: "1–2 января",
        one: [13500, 16000, 18000],
        two: [17000, 20000, 23000],
        active: true,
      },
    ],
  };
  // Привязка выполняется только при первом заполнении, затем ею управляет администратор.
  for (const [id, pattern] of [
    ["olaf", /^Олаф(?:\s|\/|$)/i],
    ["elsa", /^Эльза(?:\s|\/|$)/i],
  ] as const) {
    const animator = animators.find(
      (item) => item.active && pattern.test(item.name),
    );
    const character = content.characters.find((item) => item.id === id);
    if (animator && character) character.animatorId = animator.id;
  }
  return content;
}
