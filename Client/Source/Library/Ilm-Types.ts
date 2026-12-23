export type Supported_Language =
  | "Dutch"
  | "English"
  | "Arabic"
  | "Pashto";

export type International_Language =
  | "Dutch"
  | "English"
  | "Arabic";

export interface Vocabulary_Record {
  id: number;
  slug: string;
  category: string;
  subcategory: string;
  title: string;
  description: string | null;
  plural: string | null;
  diminutive: string | null;
  conjugations: string | null; // JSON string, verbs only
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
  content_json?: string | null;
  content?: unknown;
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
  alphabet?: Alphabet_Record[];
  vocabulary?: Vocabulary_Record[];
  grammar?: Grammar_Record[];
  lessons?: Lesson_Record[];
}

export interface Language_Query_Options {
  type?: "vocabulary" | "grammar" | "lessons" | "alphabet";
  category?: string;
  subcategory?: string;
  level?: string;
  slug?: string;
}