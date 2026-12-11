"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import type {
  CatalogAnimator,
  NewYearContent,
  NewYearSettings,
  SeasonalCharacter,
} from "./types";

const inputClass =
  "mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 disabled:bg-gray-100";
const buttonClass =
  "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50";

function Field({
  label,
  value,
  onChange,
  multiline = false,
  maxLength = 300,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  maxLength?: number;
}) {
  return (
    <label className="block text-sm font-medium text-gray-700">
      {label}
      {multiline ? (
        <textarea
          className={inputClass}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          maxLength={maxLength}
          required
        />
      ) : (
        <input
          className={inputClass}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={maxLength}
          required
        />
      )}
    </label>
  );
}

function PhotoField({
  label,
  value,
  onChange,
  onBusy,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  onBusy: (busy: boolean) => void;
}) {
  const [error, setError] = useState("");
  async function upload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
        file.type,
      ) ||
      file.size > 10 * 1024 * 1024
    ) {
      setError("Выберите JPG, PNG, WebP или AVIF до 10 МБ.");
      return;
    }
    setError("");
    onBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body,
      });
      const data = await response.json();
      if (!response.ok || typeof data.url !== "string")
        throw new Error("Не удалось загрузить фото");
      onChange(data.url);
    } catch {
      setError("Фото не загружено. Повторите попытку.");
    } finally {
      onBusy(false);
    }
  }
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-gray-700">{label}</p>
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-white">
          <Image
            src={value}
            alt={label}
            fill
            sizes="96px"
            className="object-contain"
            unoptimized
          />
        </div>
        <label className="block text-sm text-gray-600">
          Загрузить новое фото
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            aria-label={`Загрузить: ${label}`}
            onChange={upload}
            className="mt-2 block max-w-full text-sm"
          />
        </label>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function Panel({
  title,
  children,
  open = false,
}: {
  title: string;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details
      className="rounded-xl border border-gray-200 bg-white"
      open={open || undefined}
    >
      <summary className="cursor-pointer px-5 py-4 font-semibold text-gray-900">
        {title}
      </summary>
      <div className="space-y-5 border-t border-gray-100 p-5">{children}</div>
    </details>
  );
}

function ItemActions({
  index,
  total,
  onMove,
  onRemove,
}: {
  index: number;
  total: number;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        className={buttonClass}
        disabled={index === 0}
        onClick={() => onMove(-1)}
        aria-label="Переместить выше"
      >
        ↑ Выше
      </button>
      <button
        type="button"
        className={buttonClass}
        disabled={index === total - 1}
        onClick={() => onMove(1)}
        aria-label="Переместить ниже"
      >
        ↓ Ниже
      </button>
      <button
        type="button"
        className={`${buttonClass} text-red-700`}
        onClick={onRemove}
      >
        Убрать из модуля
      </button>
    </div>
  );
}

function move<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const next = [...items];
  [next[index], next[index + direction]] = [
    next[index + direction],
    next[index],
  ];
  return next;
}
const newId = () => crypto.randomUUID();

export default function NewYearAdmin() {
  const [settings, setSettings] = useState<NewYearSettings | null>(null);
  const [draft, setDraft] = useState<NewYearContent | null>(null);
  const [animators, setAnimators] = useState<CatalogAnimator[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const dirty =
    !!settings &&
    !!draft &&
    JSON.stringify(settings.content) !== JSON.stringify(draft);
  const busy = saving || uploading;

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/new-year", {
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Не удалось загрузить модуль");
      setSettings({
        enabled: data.enabled,
        revision: data.revision,
        content: data.content,
      });
      setDraft(data.content);
      setAnimators(data.animators);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save(toggle?: boolean) {
    if (!settings || !draft) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/new-year", {
        method: toggle === undefined ? "PUT" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          revision: settings.revision,
          ...(toggle === undefined ? { content: draft } : { enabled: toggle }),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Не удалось сохранить");
      setSettings(data);
      if (toggle === undefined || !dirty) setDraft(data.content);
      setMessage(
        toggle === undefined
          ? "Изменения сохранены."
          : toggle
            ? "Модуль включён: плашка и страница доступны посетителям."
            : "Модуль выключен: плашка и страница скрыты. Все данные сохранены.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  }

  if (loading)
    return (
      <p className="py-10 text-gray-600" role="status">
        Загружаем новогодний модуль…
      </p>
    );
  if (!settings || !draft)
    return (
      <div className="space-y-4 rounded-xl bg-white p-6">
        <p role="alert" className="text-red-700">
          {error}
        </p>
        <button className={buttonClass} onClick={() => void load()}>
          Повторить загрузку
        </button>
      </div>
    );
  function patch<K extends keyof NewYearContent>(
    key: K,
    value: NewYearContent[K],
  ) {
    setDraft((old) => (old ? { ...old, [key]: value } : old));
  }
  function updateCharacter(
    key: "costumes" | "characters",
    index: number,
    values: Partial<SeasonalCharacter>,
  ) {
    patch(
      key,
      draft![key].map((item, i) =>
        i === index ? { ...item, ...values } : item,
      ),
    );
  }
  function charactersEditor(key: "costumes" | "characters") {
    return (
      <>
        {draft![key].map((item, index) => (
          <div
            key={item.id}
            className="space-y-4 rounded-lg border border-gray-200 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-semibold text-gray-900">{item.name}</h3>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={item.active}
                  onChange={(e) =>
                    updateCharacter(key, index, { active: e.target.checked })
                  }
                />
                Показывать
              </label>
            </div>
            <Field
              label="Название на странице"
              value={item.name}
              maxLength={100}
              onChange={(name) => updateCharacter(key, index, { name })}
            />
            <label className="block text-sm font-medium text-gray-700">
              Связь с каталогом
              <select
                className={inputClass}
                value={item.animatorId ?? ""}
                onChange={(e) =>
                  updateCharacter(key, index, {
                    animatorId: e.target.value ? Number(e.target.value) : null,
                  })
                }
              >
                <option value="">Отдельная новогодняя фотография</option>
                {item.animatorId &&
                  !animators.some((a) => a.id === item.animatorId) && (
                    <option value={item.animatorId}>
                      Запись удалена — выберите замену
                    </option>
                  )}
                {animators.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                    {a.active ? "" : " — скрыт в каталоге"}
                  </option>
                ))}
              </select>
            </label>
            {item.animatorId !== null && (
              <p className="text-xs leading-relaxed text-gray-500">
                Фото берётся из каталога. Если герой скрыт или удалён, карточка
                на новогодней странице тоже скрывается. Обычная цена каталога не
                меняется.
              </p>
            )}
            <PhotoField
              label={
                item.animatorId === null
                  ? "Фотография"
                  : "Резервное фото, если в записи каталога нет фотографии"
              }
              value={item.imageUrl}
              onBusy={setUploading}
              onChange={(imageUrl) => updateCharacter(key, index, { imageUrl })}
            />
            <ItemActions
              index={index}
              total={draft![key].length}
              onMove={(direction) =>
                patch(key, move(draft![key], index, direction))
              }
              onRemove={() =>
                patch(
                  key,
                  draft![key].filter((_, i) => i !== index),
                )
              }
            />
          </div>
        ))}
        <button
          type="button"
          className={buttonClass}
          disabled={draft![key].length >= (key === "costumes" ? 12 : 24)}
          onClick={() =>
            patch(key, [
              ...draft![key],
              {
                id: newId(),
                name: "Новый персонаж",
                imageUrl: draft!.bannerImageUrl,
                animatorId: null,
                active: false,
              },
            ])
          }
        >
          + Добавить {key === "costumes" ? "пару" : "героя"}
        </button>
      </>
    );
  }

  return (
    <div className="space-y-5" data-testid="new-year-admin">
      <section className="space-y-4 rounded-xl border border-indigo-100 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Новогодний модуль 2027
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600">
              Один переключатель управляет плашкой на главной и всей новогодней
              страницей. При выключении фотографии, программы и цены
              сохраняются.
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-sm font-medium ${settings.enabled ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-700"}`}
          >
            {settings.enabled ? "Включён" : "Выключен"}
          </span>
        </div>
        <label className="flex min-h-11 items-center gap-3 font-medium text-gray-800">
          <input
            type="checkbox"
            role="switch"
            checked={settings.enabled}
            disabled={busy || (!settings.enabled && dirty)}
            onChange={(e) => void save(e.target.checked)}
            className="h-5 w-5 accent-indigo-600"
          />
          Показывать новогодний модуль на сайте
        </label>
        {!settings.enabled && dirty && (
          <p className="text-sm text-amber-800">
            Сначала сохраните изменения, затем включите модуль.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <a
            href="/admin/new-year/preview"
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass}
          >
            Предпросмотр сохранённой страницы ↗
          </a>
          <button
            type="button"
            className={buttonClass}
            disabled={busy}
            onClick={() => void load()}
          >
            {dirty ? "Перезагрузить и сбросить правки" : "Обновить данные"}
          </button>
        </div>
      </section>
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      <p role="status" aria-live="polite" className="text-sm text-green-800">
        {message}
      </p>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <fieldset disabled={busy} className="space-y-5">
          <Panel title="Плашка на главной и первый экран" open>
            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Заголовок плашки"
                value={draft.bannerTitle}
                maxLength={100}
                onChange={(v) => patch("bannerTitle", v)}
              />
              <Field
                label="Текст плашки"
                value={draft.bannerText}
                maxLength={200}
                onChange={(v) => patch("bannerText", v)}
              />
            </div>
            <PhotoField
              label="Фото плашки"
              value={draft.bannerImageUrl}
              onChange={(v) => patch("bannerImageUrl", v)}
              onBusy={setUploading}
            />
            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Заголовок страницы (новая строка — перенос)"
                value={draft.heroTitle}
                maxLength={180}
                multiline
                onChange={(v) => patch("heroTitle", v)}
              />
              <Field
                label="Подзаголовок страницы"
                value={draft.heroSubtitle}
                maxLength={250}
                multiline
                onChange={(v) => patch("heroSubtitle", v)}
              />
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <PhotoField
                label="Главное фото"
                value={draft.heroImageUrl}
                onChange={(v) => patch("heroImageUrl", v)}
                onBusy={setUploading}
              />
              <PhotoField
                label="Фото рядом с заявкой"
                value={draft.bookingImageUrl}
                onChange={(v) => patch("bookingImageUrl", v)}
                onBusy={setUploading}
              />
            </div>
          </Panel>
          <Panel title={`Программы · ${draft.programs.length}`}>
            {draft.programs.map((program, index) => {
              const update = (values: Partial<typeof program>) =>
                patch(
                  "programs",
                  draft.programs.map((p, i) =>
                    i === index ? { ...p, ...values } : p,
                  ),
                );
              return (
                <div
                  key={program.id}
                  className="space-y-4 rounded-lg border border-gray-200 p-4"
                >
                  <h3 className="font-semibold text-gray-900">
                    {program.title}
                  </h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <Field
                      label="Название"
                      value={program.title}
                      maxLength={100}
                      onChange={(title) => update({ title })}
                    />
                    <Field
                      label="Длительность"
                      value={program.duration}
                      maxLength={40}
                      onChange={(duration) => update({ duration })}
                    />
                  </div>
                  <Field
                    label="Для кого программа"
                    value={program.audience}
                    maxLength={250}
                    onChange={(audience) => update({ audience })}
                  />
                  <Field
                    label="Что входит (каждый пункт с новой строки, до 12 пунктов)"
                    value={program.items.join("\n")}
                    multiline
                    maxLength={3000}
                    onChange={(v) => update({ items: v.split("\n") })}
                  />
                  <div className="flex flex-wrap gap-5 text-sm text-gray-700">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={program.active}
                        onChange={(e) => update({ active: e.target.checked })}
                      />
                      Показывать
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={program.featured}
                        onChange={(e) => update({ featured: e.target.checked })}
                      />
                      Выделить золотым
                    </label>
                  </div>
                  <ItemActions
                    index={index}
                    total={draft.programs.length}
                    onMove={(d) =>
                      patch("programs", move(draft.programs, index, d))
                    }
                    onRemove={() =>
                      patch(
                        "programs",
                        draft.programs.filter((_, i) => i !== index),
                      )
                    }
                  />
                </div>
              );
            })}
            <button
              type="button"
              className={buttonClass}
              disabled={draft.programs.length >= 12}
              onClick={() =>
                patch("programs", [
                  ...draft.programs,
                  {
                    id: newId(),
                    title: "Новая программа",
                    duration: "1 час",
                    audience: "Для всей семьи",
                    items: ["Описание программы"],
                    featured: false,
                    active: false,
                  },
                ])
              }
            >
              + Добавить программу
            </button>
            <Field
              label="Примечание к программам"
              value={draft.programNote}
              maxLength={600}
              multiline
              onChange={(v) => patch("programNote", v)}
            />
          </Panel>
          <Panel title={`Дед Мороз и Снегурочка · ${draft.costumes.length}`}>
            {charactersEditor("costumes")}
          </Panel>
          <Panel title={`Другие герои · ${draft.characters.length}`}>
            {charactersEditor("characters")}
          </Panel>
          <Panel title={`Цены по датам · ${draft.priceRows.length}`}>
            <p className="rounded-lg bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
              В исходном PDF есть опечатки в январских датах. Последний
              неуточнённый диапазон не добавлен. После уточнения его можно
              внести здесь отдельной строкой.
            </p>
            {draft.priceRows.map((row, index) => {
              const update = (values: Partial<typeof row>) =>
                patch(
                  "priceRows",
                  draft.priceRows.map((r, i) =>
                    i === index ? { ...r, ...values } : r,
                  ),
                );
              return (
                <div
                  key={row.id}
                  className="space-y-4 rounded-lg border border-gray-200 p-4"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Период (заголовок группы)"
                      value={row.group}
                      maxLength={100}
                      onChange={(group) => update({ group })}
                    />
                    <Field
                      label="Дата или время"
                      value={row.label}
                      maxLength={100}
                      onChange={(label) => update({ label })}
                    />
                  </div>
                  {(["one", "two"] as const).map((cast) => (
                    <fieldset key={cast}>
                      <legend className="mb-2 text-sm font-semibold text-gray-800">
                        {cast === "one" ? "Один персонаж" : "Два персонажа"}
                      </legend>
                      <div className="grid grid-cols-3 gap-3">
                        {["30 минут", "1 час", "1,5 часа"].map(
                          (duration, i) => (
                            <label
                              key={duration}
                              className="text-xs text-gray-600"
                            >
                              {duration}, ₽
                              <input
                                type="number"
                                min={0}
                                max={1000000}
                                step={1}
                                required
                                className={inputClass}
                                value={
                                  Number.isNaN(row[cast][i]) ? "" : row[cast][i]
                                }
                                onChange={(e) => {
                                  const next = [...row[cast]] as [
                                    number,
                                    number,
                                    number,
                                  ];
                                  next[i] =
                                    e.target.value === ""
                                      ? NaN
                                      : Number(e.target.value);
                                  update({ [cast]: next });
                                }}
                              />
                            </label>
                          ),
                        )}
                      </div>
                    </fieldset>
                  ))}
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input
                      type="checkbox"
                      checked={row.active}
                      onChange={(e) => update({ active: e.target.checked })}
                    />
                    Показывать строку
                  </label>
                  <ItemActions
                    index={index}
                    total={draft.priceRows.length}
                    onMove={(d) =>
                      patch("priceRows", move(draft.priceRows, index, d))
                    }
                    onRemove={() =>
                      patch(
                        "priceRows",
                        draft.priceRows.filter((_, i) => i !== index),
                      )
                    }
                  />
                </div>
              );
            })}
            <button
              type="button"
              className={buttonClass}
              disabled={draft.priceRows.length >= 40}
              onClick={() =>
                patch("priceRows", [
                  ...draft.priceRows,
                  {
                    id: newId(),
                    group: "Январские праздники",
                    label: "Укажите дату",
                    one: [0, 0, 0],
                    two: [0, 0, 0],
                    active: false,
                  },
                ])
              }
            >
              + Добавить строку цен
            </button>
            <Field
              label="Примечание к таблице"
              value={draft.priceNote}
              maxLength={600}
              multiline
              onChange={(v) => patch("priceNote", v)}
            />
          </Panel>
          <Panel title={`Фотографии праздников · ${draft.gallery.length}`}>
            {draft.gallery.map((photo, index) => {
              const update = (values: Partial<typeof photo>) =>
                patch(
                  "gallery",
                  draft.gallery.map((p, i) =>
                    i === index ? { ...p, ...values } : p,
                  ),
                );
              return (
                <div
                  key={photo.id}
                  className="space-y-4 rounded-lg border border-gray-200 p-4"
                >
                  <Field
                    label="Описание фото"
                    value={photo.title}
                    maxLength={180}
                    onChange={(title) => update({ title })}
                  />
                  <PhotoField
                    label={photo.title}
                    value={photo.imageUrl}
                    onChange={(imageUrl) => update({ imageUrl })}
                    onBusy={setUploading}
                  />
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input
                      type="checkbox"
                      checked={photo.active}
                      onChange={(e) => update({ active: e.target.checked })}
                    />
                    Показывать
                  </label>
                  <ItemActions
                    index={index}
                    total={draft.gallery.length}
                    onMove={(d) =>
                      patch("gallery", move(draft.gallery, index, d))
                    }
                    onRemove={() =>
                      patch(
                        "gallery",
                        draft.gallery.filter((_, i) => i !== index),
                      )
                    }
                  />
                </div>
              );
            })}
            <button
              type="button"
              className={buttonClass}
              disabled={draft.gallery.length >= 12}
              onClick={() =>
                patch("gallery", [
                  ...draft.gallery,
                  {
                    id: newId(),
                    title: "Новогодний праздник",
                    imageUrl: draft.heroImageUrl,
                    active: false,
                  },
                ])
              }
            >
              + Добавить фото
            </button>
          </Panel>
          <div className="flex flex-wrap items-center gap-4 rounded-xl bg-white p-5">
            <button
              type="submit"
              disabled={busy || !dirty}
              className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving
                ? "Сохраняем…"
                : uploading
                  ? "Загружаем фото…"
                  : "Сохранить изменения"}
            </button>
            <span className="text-sm text-gray-600">
              {dirty
                ? "Есть несохранённые изменения"
                : "Все изменения сохранены"}
            </span>
            {error && <p className="w-full text-sm text-red-800">{error}</p>}
          </div>
        </fieldset>
      </form>
    </div>
  );
}
