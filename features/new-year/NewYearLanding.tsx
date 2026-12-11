"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import Reveal from "@/app/site/components/Reveal";
import RequestForm from "@/app/site/components/RequestForm";
import { Icon } from "@/app/site/components/Icon";
import {
  SITE_PHONE_DISPLAY,
  SITE_PHONE_HREF,
} from "@/app/site/content/contacts";
import type { NewYearContent, SeasonalCharacter } from "./types";
import styles from "./NewYear.module.css";

const money = new Intl.NumberFormat("ru-RU");

function Heading({
  eyebrow,
  title,
  accent,
  description,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  description?: string;
}) {
  return (
    <div className={styles.heading}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2>
        {title}
        <em>{accent}</em>
      </h2>
      {description && <p>{description}</p>}
    </div>
  );
}

export default function NewYearLanding({
  content,
}: {
  content: NewYearContent;
}) {
  const [actorCount, setActorCount] = useState<1 | 2>(2);
  const [subject, setSubject] = useState("Новогодний праздник 2027");
  const [date, setDate] = useState("");
  const bookingHeading = useRef<HTMLHeadingElement>(null);
  const priceGroups: { label: string; rows: NewYearContent["priceRows"] }[] =
    [];
  for (const row of content.priceRows) {
    if (priceGroups.at(-1)?.label !== row.group)
      priceGroups.push({ label: row.group, rows: [] });
    priceGroups.at(-1)!.rows.push(row);
  }
  function book(choice: string) {
    setSubject(choice);
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    document.getElementById("new-year-booking")?.scrollIntoView({
      behavior: reduceMotion ? "instant" : "smooth",
      block: "start",
    });
    bookingHeading.current?.focus({ preventScroll: true });
  }
  const context = [
    subject,
    date
      ? `Дата: ${date.split("-").reverse().join(".")}`
      : "Дата: обсудим с менеджером",
    actorCount === 1
      ? "Один персонаж: Дед Мороз или Снегурочка"
      : "Два персонажа: Дед Мороз и Снегурочка",
  ].join("\n");

  function characterCard(item: SeasonalCharacter, costume = false) {
    return (
      <article
        key={item.id}
        className={costume ? styles.costume : styles.character}
      >
        <div className={styles.characterPhoto}>
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            sizes={
              costume
                ? "(max-width: 700px) 90vw, 33vw"
                : "(max-width: 700px) 45vw, 25vw"
            }
          />
        </div>
        <div className={styles.characterCaption}>
          <h3>{item.name}</h3>
          <button
            type="button"
            onClick={() =>
              book(`${costume ? "Пара" : "Персонаж"}: ${item.name}`)
            }
            aria-label={`Выбрать ${item.name}`}
          >
            <Icon name="arrow" />
          </button>
        </div>
      </article>
    );
  }

  return (
    <div className={styles.page} data-testid="new-year-page">
      <div className={styles.bridge} aria-hidden="true" />
      <section className={styles.hero} aria-labelledby="new-year-title">
        <div className={styles.garland} aria-hidden="true">
          <Image
            src="/new-year-2027/garland.webp"
            alt=""
            fill
            sizes="100vw"
            priority
          />
        </div>
        <div className={styles.shell}>
          <Link href="/" className={styles.back}>
            ← На главную
          </Link>
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={styles.badge}>Новый год 2027</p>
              <h1 id="new-year-title">
                {content.heroTitle
                  .split("\n")
                  .map((line, index) =>
                    index === 1 ? (
                      <em key={index}>{line}</em>
                    ) : (
                      <span key={index}>{line}</span>
                    ),
                  )}
              </h1>
              <p className={styles.subtitle}>{content.heroSubtitle}</p>
              <div className={styles.actions}>
                <a href="#new-year-programs" className={styles.goldButton}>
                  Выбрать программу
                </a>
                <a href="#new-year-prices" className={styles.textLink}>
                  Посмотреть цены
                </a>
              </div>
              <p className={styles.meta}>
                <span>30 минут · 1 час · 1,5 часа</span>
                <span>Москва и Московская область</span>
              </p>
            </div>
            <div className={styles.heroPhoto}>
              <Image
                src={content.heroImageUrl}
                alt="Дед Мороз и Снегурочка на празднике Мастерской праздника"
                fill
                sizes="(max-width: 700px) 90vw, 46vw"
                priority
              />
              <span className={styles.photoCaption}>
                Настоящие герои.
                <br />
                Настоящие эмоции.
              </span>
            </div>
          </div>
          <div className={styles.heroFoot}>
            <span>Музыка и зимние игры</span>
            <span>Вручение подарков</span>
            <span>Фото на память</span>
          </div>
        </div>
      </section>

      <nav
        className={styles.sectionNav}
        aria-label="Разделы новогодней страницы"
      >
        <a href="#new-year-programs">Программы</a>
        {content.costumes.length > 0 && (
          <a href="#new-year-costumes">Костюмы</a>
        )}
        <a href="#new-year-prices">Цены</a>
        {content.gallery.length > 0 && (
          <a href="#new-year-gallery">Фотографии</a>
        )}
      </nav>

      <section className={styles.section} id="new-year-programs">
        <div className={styles.shell}>
          <Reveal>
            <Heading
              eyebrow="Новогодние истории"
              title="Ваш праздник."
              accent="Ваше маленькое чудо."
              description="От первого знакомства с Дедушкой Морозом до большого семейного приключения."
            />
          </Reveal>
          <div className={styles.programGrid}>
            {content.programs.map((program, index) => (
              <Reveal
                key={program.id}
                delay={index * 0.06}
                className={styles.programReveal}
              >
                <article
                  className={`${styles.program} ${program.featured ? styles.featured : ""}`}
                >
                  <span className={styles.duration}>{program.duration}</span>
                  <h3>{program.title}</h3>
                  <p className={styles.audience}>{program.audience}</p>
                  <ul>
                    {program.items.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className={styles.redButton}
                    onClick={() =>
                      book(`${program.title} — ${program.duration}`)
                    }
                  >
                    Выбрать программу
                    <span className="sr-only"> «{program.title}»</span>
                  </button>
                </article>
              </Reveal>
            ))}
          </div>
          <p className={styles.footnote}>{content.programNote}</p>
        </div>
      </section>

      {content.costumes.length > 0 && (
        <section className={styles.section} id="new-year-costumes">
          <div className={styles.shell}>
            <Reveal>
              <Heading
                eyebrow="Те самые герои — вживую"
                title="Дед Мороз"
                accent="и Снегурочка"
                description="Выберите образ для вашей новогодней истории. На фотографиях — костюмы из нашей праздничной коллекции."
              />
            </Reveal>
            <div className={styles.costumeGrid}>
              {content.costumes.map((item) => characterCard(item, true))}
            </div>
          </div>
        </section>
      )}

      <section className={styles.section} id="new-year-prices">
        <div className={styles.shell}>
          <Reveal>
            <Heading
              eyebrow="Всё по полочкам"
              title="Стоимость"
              accent="новогоднего волшебства"
              description="Выберите количество персонажей и посмотрите цену для вашей даты."
            />
          </Reveal>
          <div className={styles.priceCard}>
            <div
              className={styles.actorSwitch}
              role="group"
              aria-label="Количество персонажей"
            >
              {([1, 2] as const).map((count) => (
                <button
                  key={count}
                  type="button"
                  aria-pressed={actorCount === count}
                  onClick={() => setActorCount(count)}
                >
                  {count === 1 ? "Один персонаж" : "Два персонажа"}
                  <span>
                    {count === 1
                      ? "Дед Мороз или Снегурочка"
                      : "Дед Мороз и Снегурочка"}
                  </span>
                </button>
              ))}
            </div>
            <div className={styles.priceTitle}>
              <h3 aria-live="polite">
                {actorCount === 1
                  ? "Дед Мороз или Снегурочка"
                  : "Дед Мороз и Снегурочка"}
              </h3>
              <span>Цены в рублях</span>
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.priceTable}>
                <caption className="sr-only">
                  Стоимость поздравления:{" "}
                  {actorCount === 1 ? "один персонаж" : "два персонажа"}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Дата / время</th>
                    <th scope="col">30 минут</th>
                    <th scope="col">1 час</th>
                    <th scope="col">1,5 часа</th>
                  </tr>
                </thead>
                {priceGroups.map((group, index) => (
                  <tbody key={index}>
                    <tr className={styles.tableGroup}>
                      <th colSpan={4} scope="rowgroup">
                        {group.label}
                      </th>
                    </tr>
                    {group.rows.map((row) => (
                      <tr key={row.id}>
                        <th scope="row">{row.label}</th>
                        {(actorCount === 1 ? row.one : row.two).map(
                          (value, i) => (
                            <td key={i}>{money.format(value)}</td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
            </div>
            <div className={styles.priceBottom}>
              <p>{content.priceNote}</p>
              <button
                type="button"
                className={styles.redButton}
                onClick={() =>
                  book("Уточнить дату и стоимость новогодней программы")
                }
              >
                Уточнить дату и стоимость
              </button>
            </div>
          </div>
        </div>
      </section>

      {content.characters.length > 0 && (
        <section className={styles.section}>
          <div className={styles.shell}>
            <Reveal>
              <Heading
                eyebrow="Ещё больше поводов улыбнуться"
                title="Другие герои"
                accent="вашего праздника"
                description="Добавьте любимого персонажа к новогодней истории. Состав и стоимость обсудим при бронировании."
              />
            </Reveal>
            <div className={styles.characterGrid}>
              {content.characters.map((item) => characterCard(item))}
            </div>
          </div>
        </section>
      )}

      {content.gallery.length > 0 && (
        <section
          className={`${styles.section} ${styles.gallerySection}`}
          id="new-year-gallery"
        >
          <div className={styles.shell}>
            <Reveal>
              <Heading
                eyebrow="Моменты, которые остаются"
                title="Новый год"
                accent="в настоящих эмоциях"
                description="Хороводы, первые встречи с волшебством и счастливые семейные фотографии."
              />
            </Reveal>
            <div className={styles.gallery}>
              {content.gallery.map((photo) => (
                <div key={photo.id}>
                  <Image
                    src={photo.imageUrl}
                    alt={photo.title}
                    fill
                    sizes="(max-width: 700px) 90vw, 33vw"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={styles.section}>
        <div className={styles.shell}>
          <Reveal>
            <Heading
              eyebrow="Сказка сама найдёт дорогу"
              title="Праздник там,"
              accent="где собираются ваши близкие"
            />
          </Reveal>
          <div className={styles.locations}>
            {[
              ["У вас дома", "Тёплое поздравление в кругу семьи"],
              ["За городом", "Большой праздник в загородном доме"],
              ["В кафе", "Новогодняя история для вашей компании"],
              ["В детском саду", "Игры, танцы и встреча с любимыми героями"],
            ].map(([title, description]) => (
              <div key={title}>
                <span aria-hidden="true">✦</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        className={`${styles.section} ${styles.bookingSection}`}
        id="new-year-booking"
      >
        <div className={styles.shell}>
          <div className={styles.bookingGrid}>
            <div className={styles.bookingCopy}>
              <p className={styles.eyebrow}>Начнём вашу новогоднюю историю?</p>
              <h2 ref={bookingHeading} tabIndex={-1}>
                Осталось выбрать<em>день для чуда</em>
              </h2>
              <p>
                Расскажите, когда и где вы хотите провести праздник. Поможем
                подобрать программу и персонажей.
              </p>
              <div className={styles.bookingPhoto}>
                <Image
                  src={content.bookingImageUrl}
                  alt="Гости новогоднего праздника"
                  fill
                  sizes="(max-width: 700px) 90vw, 44vw"
                />
              </div>
              <a className={styles.phone} href={SITE_PHONE_HREF}>
                {SITE_PHONE_DISPLAY}
              </a>
            </div>
            <div className={styles.bookingForm}>
              <RequestForm requestContext={context}>
                <label className={styles.formLabel}>
                  Ваши пожелания
                  <input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    maxLength={200}
                  />
                </label>
                <div className={styles.formRow}>
                  <label className={styles.formLabel}>
                    Дата праздника
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      min="2026-12-01"
                      max="2027-01-31"
                    />
                  </label>
                  <label className={styles.formLabel}>
                    Персонажи
                    <select
                      value={actorCount}
                      onChange={(e) =>
                        setActorCount(Number(e.target.value) as 1 | 2)
                      }
                    >
                      <option value={2}>Два персонажа</option>
                      <option value={1}>Один персонаж</option>
                    </select>
                  </label>
                </div>
              </RequestForm>
            </div>
          </div>
        </div>
      </section>
      <div className={styles.bottomBridge} aria-hidden="true" />
    </div>
  );
}
