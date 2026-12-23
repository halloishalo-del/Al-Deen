import { Fetch_With_Cache_Fallback } from "./Service-Worker-Cache-Store.js";
import {
  Supported_Language,
  Vocabulary_Record,
  Grammar_Record,
  Lesson_Record,
  Language_Corpus_Response,
  Language_Query_Options,
  Alphabet_Record
} from "./Ilm-Types.js";

const BASE_URL = "/API/Ilm";

type Lesson_List_Response =
  | Lesson_Record[]
  | { lessons?: Lesson_Record[] }
  | Language_Corpus_Response;

/**
 * Low-level query builder for the language part of the Ilm endpoint.
 */
export async function Fetch_Language_Data<T = any>(
  lang: Supported_Language,
  options: Language_Query_Options = {}
): Promise<T> {
  const params = new URLSearchParams({ lang });

  if (options.type) params.set("type", options.type);
  if (options.category) params.set("category", options.category);
  if (options.subcategory) params.set("subcategory", options.subcategory);
  if (options.level) params.set("level", options.level);
  if (options.slug) params.set("slug", options.slug);

  const requestUrl = `${BASE_URL}?${params.toString()}`;

  return Fetch_With_Cache_Fallback<T>(requestUrl);
}

/**
 * Fetch full language bundle.
 */
export async function Get_Full_Language_Corpus(
  lang: Supported_Language
): Promise<Language_Corpus_Response> {
  const response =
    await Fetch_Language_Data<Language_Corpus_Response>(lang);

  return {
    alphabet: response?.alphabet ?? [],
    vocabulary: response?.vocabulary ?? [],
    grammar: response?.grammar ?? [],
    lessons: response?.lessons ?? []
  };
}

/**
 * Fetch Vocabulary records.
 */
export async function Get_Vocabulary_List(
  lang: Supported_Language,
  category?: string,
  subcategory?: string
): Promise<Vocabulary_Record[]> {
  const response = await Fetch_Language_Data<{
    vocabulary?: Vocabulary_Record[];
  }>(lang, {
    type: "vocabulary",
    category,
    subcategory
  });

  return response?.vocabulary ?? [];
}

/**
 * Fetch single Vocabulary entry.
 */
export async function Get_Vocabulary_Item(
  lang: Supported_Language,
  slug: string
): Promise<Vocabulary_Record> {
  return Fetch_Language_Data<Vocabulary_Record>(lang, {
    type: "vocabulary",
    slug
  });
}

/**
 * Fetch Grammar records.
 */
export async function Get_Grammar_List(
  lang: Supported_Language,
  category?: string,
  subcategory?: string
): Promise<Grammar_Record[]> {
  const response = await Fetch_Language_Data<{
    grammar?: Grammar_Record[];
  }>(lang, {
    type: "grammar",
    category,
    subcategory
  });

  return response?.grammar ?? [];
}

/**
 * Fetch single Grammar entry.
 */
export async function Get_Grammar_Item(
  lang: Supported_Language,
  slug: string
): Promise<Grammar_Record> {
  return Fetch_Language_Data<Grammar_Record>(lang, {
    type: "grammar",
    slug
  });
}

/**
 * Fetch Lessons records.
 *
 * Supports both:
 * { lessons: [...] }
 * and:
 * [...]
 */
export async function Get_Lessons_List(
  lang: Supported_Language,
  level?: string
): Promise<Lesson_Record[]> {
  const response =
    await Fetch_Language_Data<Lesson_List_Response>(lang, {
      type: "lessons",
      level
    });

  const lessons = Array.isArray(response)
    ? response
    : response?.lessons ?? [];

  if (!Array.isArray(lessons)) {
    throw new Error("Invalid lessons response from Ilm API.");
  }

  return lessons;
}

/**
 * Fetch a single Lesson entry.
 */
export async function Get_Lesson_Item(
  lang: Supported_Language,
  slug: string
): Promise<Lesson_Record & { content: unknown }> {
  return Fetch_Language_Data<Lesson_Record & {
    content: unknown;
  }>(lang, {
    type: "lessons",
    slug
  });
}

/**
 * Fetch Alphabet records (currently Arabic only).
 */
export async function Get_Alphabet_List(
  lang: Supported_Language
): Promise<Alphabet_Record[]> {
  const response = await Fetch_Language_Data<{
    alphabet?: Alphabet_Record[];
  }>(lang, { type: "alphabet" });

  return response?.alphabet ?? [];
}

/**
 * Fetch Islam lessons.
 */
export async function Get_Islam_Lessons_List(
  level?: string
): Promise<Lesson_Record[]> {
  const params = new URLSearchParams({ subject: "islam" });
  if (level) params.set("level", level);

  const response = await Fetch_With_Cache_Fallback<{
    lessons?: Lesson_Record[];
  }>(`${BASE_URL}?${params.toString()}`);

  return response?.lessons ?? [];
}

/**
 * Fetch a single Islam lesson.
 */
export async function Get_Islam_Lesson_Item(
  slug: string
): Promise<Lesson_Record & { content: unknown }> {
  const params = new URLSearchParams({ subject: "islam", slug });

  return Fetch_With_Cache_Fallback<Lesson_Record & {
    content: unknown;
  }>(`${BASE_URL}?${params.toString()}`);
}