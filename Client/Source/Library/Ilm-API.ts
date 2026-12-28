import { Fetch_With_Cache_Fallback } from "./Service-Worker-Cache-Store.js";
import type {
  Supported_Language,
  Vocabulary_Record,
  Grammar_Record,
  Lesson_Record,
  Lesson_With_Content,
  Alphabet_Record,
  Language_Corpus_Response,
  Language_Query_Options,
  Ilm_Resource,
} from "./Ilm-Types.js";

const BASE_URL = "/API/Ilm";

/**
 * Centrale client voor de Ilm API-route op de Express-server.
 * Query-parameternamen volgen exact de serverroute: Resource, Language, Category, ...
 */
export async function Fetch_Ilm_Data<T = unknown>(
  resource: Ilm_Resource,
  lang?: Supported_Language,
  options: Language_Query_Options = {},
): Promise<T> {
  const params = new URLSearchParams({ Resource: resource });

  if (lang) params.set("Language", lang);
  if (options.category) params.set("Category", options.category);
  if (options.subcategory) params.set("Subcategory", options.subcategory);
  if (options.slug) params.set("Slug", options.slug);
  if (options.search) params.set("Search", options.search);
  if (options.level) params.set("Level", options.level);
  if (options.position !== undefined) params.set("Position", String(options.position));
  if (options.availableCategories) params.set("Available-Categories", "true");
  if (options.availableSubcategories) params.set("Available-Subcategories", "true");
  if (options.availableLevels) params.set("Available-Levels", "true");

  return Fetch_With_Cache_Fallback<T>(`${BASE_URL}?${params.toString()}`);
}

/** Haalt Vocabulary, Grammar en Lessons parallel op. */
export async function Get_Full_Language_Corpus(
  lang: Supported_Language,
): Promise<Language_Corpus_Response> {
  const [vocabulary, grammar, lessons] = await Promise.all([
    Get_Vocabulary_List(lang),
    Get_Grammar_List(lang),
    Get_Lessons_List(lang),
  ]);
  return { vocabulary, grammar, lessons };
}

export function Get_Vocabulary_List(
  lang: Supported_Language,
  category?: string,
  subcategory?: string,
): Promise<Vocabulary_Record[]> {
  return Fetch_Ilm_Data("Vocabulary", lang, { category, subcategory });
}

export function Get_Vocabulary_Item(
  lang: Supported_Language,
  slug: string,
): Promise<Vocabulary_Record> {
  return Fetch_Ilm_Data("Vocabulary", lang, { slug });
}

export function Search_Vocabulary_List(
  lang: Supported_Language,
  search: string,
  category?: string,
  subcategory?: string,
): Promise<Vocabulary_Record[]> {
  return Fetch_Ilm_Data("Vocabulary", lang, { search, category, subcategory });
}

export async function Get_Vocabulary_Categories(
  lang: Supported_Language,
): Promise<string[]> {
  const response = await Fetch_Ilm_Data<{ Categories: string[] }>(
    "Vocabulary", lang, { availableCategories: true },
  );
  return response.Categories ?? [];
}

export async function Get_Vocabulary_Subcategories(
  lang: Supported_Language,
  category: string,
): Promise<string[]> {
  const response = await Fetch_Ilm_Data<{ Subcategories: string[] }>(
    "Vocabulary", lang, { category, availableSubcategories: true },
  );
  return response.Subcategories ?? [];
}

export function Get_Grammar_List(
  lang: Supported_Language,
  category?: string,
  subcategory?: string,
): Promise<Grammar_Record[]> {
  return Fetch_Ilm_Data("Grammar", lang, { category, subcategory });
}

export function Get_Grammar_Item(
  lang: Supported_Language,
  slug: string,
): Promise<Grammar_Record> {
  return Fetch_Ilm_Data("Grammar", lang, { slug });
}

export function Search_Grammar_List(
  lang: Supported_Language,
  search: string,
  category?: string,
  subcategory?: string,
): Promise<Grammar_Record[]> {
  return Fetch_Ilm_Data("Grammar", lang, { search, category, subcategory });
}

export async function Get_Grammar_Categories(
  lang: Supported_Language,
): Promise<string[]> {
  const response = await Fetch_Ilm_Data<{ Categories: string[] }>(
    "Grammar", lang, { availableCategories: true },
  );
  return response.Categories ?? [];
}

export async function Get_Grammar_Subcategories(
  lang: Supported_Language,
  category: string,
): Promise<string[]> {
  const response = await Fetch_Ilm_Data<{ Subcategories: string[] }>(
    "Grammar", lang, { category, availableSubcategories: true },
  );
  return response.Subcategories ?? [];
}

export function Get_Lessons_List(
  lang: Supported_Language,
  level?: string,
): Promise<Lesson_Record[]> {
  return Fetch_Ilm_Data("Lessons", lang, { level });
}

export function Get_Lesson_Item(
  lang: Supported_Language,
  slug: string,
): Promise<Lesson_With_Content> {
  return Fetch_Ilm_Data("Lessons", lang, { slug });
}

export async function Get_Lesson_Levels(
  lang: Supported_Language,
): Promise<string[]> {
  const response = await Fetch_Ilm_Data<{ Levels: string[] }>(
    "Lessons", lang, { availableLevels: true },
  );
  return response.Levels ?? [];
}

export function Get_Alphabet_List(
  lang: Supported_Language,
): Promise<Alphabet_Record[]> {
  return Fetch_Ilm_Data("Alphabet", lang);
}

export function Get_Alphabet_Item(
  lang: Supported_Language,
  position: number,
): Promise<Alphabet_Record> {
  return Fetch_Ilm_Data("Alphabet", lang, { position });
}

export function Get_Islam_Lessons(
  level?: string,
): Promise<Lesson_Record[]> {
  return Fetch_Ilm_Data("Islam", undefined, { level });
}

export function Get_Islam_Lesson_Item(
  slug: string,
): Promise<Lesson_With_Content> {
  return Fetch_Ilm_Data("Islam", undefined, { slug });
}

export async function Get_Islam_Lesson_Levels(): Promise<string[]> {
  const response = await Fetch_Ilm_Data<{ Levels: string[] }>(
    "Islam", undefined, { availableLevels: true },
  );
  return response.Levels ?? [];
}
export function Get_Islam_Lessons_List(
  level?: string,
): Promise<Lesson_Record[]> {
  return Fetch_Ilm_Data("Islam", undefined, { level });
}