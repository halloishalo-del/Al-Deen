export const SUPPORTED_LANGUAGES = [
  "Dutch",
  "English",
  "Arabic",
  "Pashto",
] as const;

export type Supported_Language = (typeof SUPPORTED_LANGUAGES)[number];
export type International_Language = "Dutch" | "English" | "Arabic";

export type Ilm_Resource =
  | "Vocabulary"
  | "Grammar"
  | "Lessons"
  | "Alphabet"
  | "Islam";

export interface Vocabulary_Record {
  id: number;
  slug: string;
  category: string;
  subcategory: string;
  title: string;
  description: string | null;
  plural: string | null;
  diminutive: string | null;
  conjugations: string | null;
  example_sentence: string | null;
  pronunciation: string | null;
  gender: string | null;
}

export interface Grammar_Record {
  id: number;
  slug: string;
  category: string;
  subcategory: string;
  term: string;
  rule_explanation: string | null;
  example_usage: string | null;
}

export interface Lesson_Record {
  id: number;
  slug: string;
  level: string;
  content_json: string;
}

export interface Lesson_With_Content extends Lesson_Record {
  content: unknown;
}

export interface Alphabet_Record {
  position: number;
  isolated: string;
  initial: string;
  medial: string;
  final: string;
  name: string;
}

export interface Language_Corpus_Response {
  vocabulary: Vocabulary_Record[];
  grammar: Grammar_Record[];
  lessons: Lesson_Record[];
}

export interface Language_Query_Options {
  category?: string;
  subcategory?: string;
  level?: string;
  slug?: string;
  search?: string;
  position?: number;
  availableCategories?: boolean;
  availableSubcategories?: boolean;
  availableLevels?: boolean;
}
