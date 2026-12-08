export const NEW_YEAR_KEY = "new-year-2027";
export const NEW_YEAR_PATH = "/new-year-2027";

export type SeasonalProgram = {
  id: string;
  title: string;
  duration: string;
  audience: string;
  items: string[];
  featured: boolean;
  active: boolean;
};

export type SeasonalCharacter = {
  id: string;
  name: string;
  imageUrl: string;
  animatorId: number | null;
  active: boolean;
};

export type SeasonalPhoto = {
  id: string;
  title: string;
  imageUrl: string;
  active: boolean;
};

export type SeasonalPriceRow = {
  id: string;
  group: string;
  label: string;
  one: [number, number, number];
  two: [number, number, number];
  active: boolean;
};

export type NewYearContent = {
  bannerTitle: string;
  bannerText: string;
  bannerImageUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  bookingImageUrl: string;
  programNote: string;
  priceNote: string;
  programs: SeasonalProgram[];
  costumes: SeasonalCharacter[];
  characters: SeasonalCharacter[];
  gallery: SeasonalPhoto[];
  priceRows: SeasonalPriceRow[];
};

export type NewYearSettings = {
  enabled: boolean;
  revision: number;
  content: NewYearContent;
};

export type CatalogAnimator = {
  id: number;
  name: string;
  imageUrl: string | null;
  active: boolean;
};
