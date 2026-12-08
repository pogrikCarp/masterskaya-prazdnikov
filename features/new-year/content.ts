import type {
  CatalogAnimator,
  NewYearContent,
  SeasonalCharacter,
} from "./types";

/** Связанный скрытый/удалённый герой не должен вновь появляться из резервного фото. */
export function resolveNewYearContent(
  content: NewYearContent,
  animators: CatalogAnimator[],
): NewYearContent {
  const byId = new Map(
    animators.filter((item) => item.active).map((item) => [item.id, item]),
  );
  const resolve = (items: SeasonalCharacter[]) =>
    items.flatMap((item) => {
      if (!item.active) return [];
      if (item.animatorId === null) return [item];
      const animator = byId.get(item.animatorId);
      return animator
        ? [
            {
              ...item,
              imageUrl:
                animator.imageUrl?.replace(/^\/uploads\//, "/api/uploads/") ||
                item.imageUrl,
            },
          ]
        : [];
    });
  return {
    ...content,
    programs: content.programs.filter((item) => item.active),
    costumes: resolve(content.costumes),
    characters: resolve(content.characters),
    gallery: content.gallery.filter((item) => item.active),
    priceRows: content.priceRows.filter((item) => item.active),
  };
}
