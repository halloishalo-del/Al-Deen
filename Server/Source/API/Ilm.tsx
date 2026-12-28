import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/* -------------------------------------------------------------------------- */
/* Configuration                                                              */
/* -------------------------------------------------------------------------- */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const SUPPORTED_LANGUAGES = [
  "Dutch",
  "English",
  "Arabic",
  "Pashto"
] as const;

export type Supported_Language = (typeof SUPPORTED_LANGUAGES)[number];
export type International_Language = "Dutch" | "English" | "Arabic";

export type Language_Database =
  | "Vocabulary"
  | "Grammar"
  | "Lesson"
  | "Alphabet";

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

/**
 * The builder in Ilm/Config.ts writes databases to:
 *   Server/Asset/Corpus/Ilm
 *
 * This resolver supports the usual Server/API layout, as well as execution
 * from a compiled directory. The old Corpus/Language location is retained
 * as a fallback for installations that have not yet moved their databases.
 */
function Resolve_Corpus_Directory(): string {
  const candidates = [
    path.resolve(__dirname, "../Asset/Corpus/Ilm"),
    path.resolve(__dirname, "../../Server/Asset/Corpus/Ilm"),
    path.resolve(__dirname, "../../Asset/Corpus/Ilm"),
    path.resolve(__dirname, "../Asset/Corpus"),
    path.resolve(__dirname, "../../Asset/Corpus")
  ];

  for (const candidate of candidates) {
    if (
      fs.existsSync(path.join(candidate, "Language")) ||
      fs.existsSync(path.join(candidate, "Islam"))
    ) {
      return candidate;
    }
  }

  throw new Error(
    `Ilm corpus directory not found. Checked:\n${candidates.join("\n")}`
  );
}

function Validate_Language(lang: string): asserts lang is Supported_Language {
  if (!SUPPORTED_LANGUAGES.includes(lang as Supported_Language)) {
    throw new Error(
      `Unsupported language '${lang}'. Supported languages: ${SUPPORTED_LANGUAGES.join(", ")}.`
    );
  }
}

function Open_Language_DB(
  lang: Supported_Language,
  dbName: Language_Database
): Database.Database {
  Validate_Language(lang);

  const corpusDir = Resolve_Corpus_Directory();
  const dbPath = path.join(corpusDir, "Language", lang, `${dbName}.db`);

  if (!fs.existsSync(dbPath)) {
    throw new Error(
      `${dbName}.db for '${lang}' was not found at '${dbPath}'. ` +
      "Run the Ilm database build script first."
    );
  }

  return new Database(dbPath, {
    readonly: true,
    fileMustExist: true
  });
}

function Open_Islam_Lesson_DB(): Database.Database {
  const corpusDir = Resolve_Corpus_Directory();
  const dbPath = path.join(corpusDir, "Islam", "Lesson.db");

  if (!fs.existsSync(dbPath)) {
    throw new Error(
      `Islam Lesson.db was not found at '${dbPath}'. ` +
      "Run the Ilm database build script first."
    );
  }

  return new Database(dbPath, {
    readonly: true,
    fileMustExist: true
  });
}

function Parse_Lesson_Content(contentJson: string, slug: string): unknown {
  try {
    return JSON.parse(contentJson) as unknown;
  } catch (error) {
    throw new Error(
      `Invalid JSON content in lesson '${slug}': ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}

/* -------------------------------------------------------------------------- */
/* Vocabulary API                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Returns vocabulary entries.
 * Optional filters can be combined.
 */
export function Get_Vocabulary(
  lang: Supported_Language,
  category?: string,
  subcategory?: string
): Vocabulary_Record[] {
  const db = Open_Language_DB(lang, "Vocabulary");

  try {
    let sql = "SELECT * FROM vocabulary";
    const conditions: string[] = [];
    const params: string[] = [];

    if (category) {
      conditions.push("category = ?");
      params.push(category);
    }

    if (subcategory) {
      conditions.push("subcategory = ?");
      params.push(subcategory);
    }

    if (conditions.length > 0) {
      sql += ` WHERE ${conditions.join(" AND ")}`;
    }

    sql += " ORDER BY category ASC, subcategory ASC, title COLLATE NOCASE ASC";

    return db.prepare(sql).all(...params) as Vocabulary_Record[];
  } finally {
    db.close();
  }
}

export function Get_Vocabulary_By_Slug(
  lang: Supported_Language,
  slug: string
): Vocabulary_Record | null {
  const db = Open_Language_DB(lang, "Vocabulary");

  try {
    const row = db
      .prepare("SELECT * FROM vocabulary WHERE slug = ?")
      .get(slug) as Vocabulary_Record | undefined;

    return row ?? null;
  } finally {
    db.close();
  }
}

export function Search_Vocabulary(
  lang: Supported_Language,
  searchTerm: string,
  category?: string,
  subcategory?: string
): Vocabulary_Record[] {
  const term = searchTerm.trim();
  if (!term) return [];

  const db = Open_Language_DB(lang, "Vocabulary");

  try {
    let sql = `
      SELECT * FROM vocabulary
      WHERE (
        title LIKE ?
        OR slug LIKE ?
        OR description LIKE ?
        OR plural LIKE ?
        OR diminutive LIKE ?
        OR example_sentence LIKE ?
        OR pronunciation LIKE ?
        OR gender LIKE ?
      )
    `;

    const pattern = `%${term}%`;
    const params: string[] = Array(8).fill(pattern);

    if (category) {
      sql += " AND category = ?";
      params.push(category);
    }

    if (subcategory) {
      sql += " AND subcategory = ?";
      params.push(subcategory);
    }

    sql += " ORDER BY title COLLATE NOCASE ASC";

    return db.prepare(sql).all(...params) as Vocabulary_Record[];
  } finally {
    db.close();
  }
}

export function Get_Vocabulary_Categories(
  lang: Supported_Language
): string[] {
  const db = Open_Language_DB(lang, "Vocabulary");

  try {
    const rows = db
      .prepare(
        "SELECT DISTINCT category FROM vocabulary ORDER BY category COLLATE NOCASE ASC"
      )
      .all() as Array<{ category: string }>;

    return rows.map((row) => row.category);
  } finally {
    db.close();
  }
}

export function Get_Vocabulary_Subcategories(
  lang: Supported_Language,
  category: string
): string[] {
  const db = Open_Language_DB(lang, "Vocabulary");

  try {
    const rows = db
      .prepare(
        `SELECT DISTINCT subcategory
         FROM vocabulary
         WHERE category = ?
         ORDER BY subcategory COLLATE NOCASE ASC`
      )
      .all(category) as Array<{ subcategory: string }>;

    return rows.map((row) => row.subcategory);
  } finally {
    db.close();
  }
}

/* -------------------------------------------------------------------------- */
/* Grammar API                                                                */
/* -------------------------------------------------------------------------- */

export function Get_Grammar(
  lang: Supported_Language,
  category?: string,
  subcategory?: string
): Grammar_Record[] {
  const db = Open_Language_DB(lang, "Grammar");

  try {
    let sql = "SELECT * FROM grammar";
    const conditions: string[] = [];
    const params: string[] = [];

    if (category) {
      conditions.push("category = ?");
      params.push(category);
    }

    if (subcategory) {
      conditions.push("subcategory = ?");
      params.push(subcategory);
    }

    if (conditions.length > 0) {
      sql += ` WHERE ${conditions.join(" AND ")}`;
    }

    sql += " ORDER BY category ASC, subcategory ASC, term COLLATE NOCASE ASC";

    return db.prepare(sql).all(...params) as Grammar_Record[];
  } finally {
    db.close();
  }
}

export function Get_Grammar_By_Slug(
  lang: Supported_Language,
  slug: string
): Grammar_Record | null {
  const db = Open_Language_DB(lang, "Grammar");

  try {
    const row = db
      .prepare("SELECT * FROM grammar WHERE slug = ?")
      .get(slug) as Grammar_Record | undefined;

    return row ?? null;
  } finally {
    db.close();
  }
}

export function Search_Grammar(
  lang: Supported_Language,
  searchTerm: string,
  category?: string,
  subcategory?: string
): Grammar_Record[] {
  const term = searchTerm.trim();
  if (!term) return [];

  const db = Open_Language_DB(lang, "Grammar");

  try {
    let sql = `
      SELECT * FROM grammar
      WHERE (
        term LIKE ?
        OR slug LIKE ?
        OR rule_explanation LIKE ?
        OR example_usage LIKE ?
      )
    `;

    const pattern = `%${term}%`;
    const params: string[] = Array(4).fill(pattern);

    if (category) {
      sql += " AND category = ?";
      params.push(category);
    }

    if (subcategory) {
      sql += " AND subcategory = ?";
      params.push(subcategory);
    }

    sql += " ORDER BY term COLLATE NOCASE ASC";

    return db.prepare(sql).all(...params) as Grammar_Record[];
  } finally {
    db.close();
  }
}

export function Get_Grammar_Categories(lang: Supported_Language): string[] {
  const db = Open_Language_DB(lang, "Grammar");

  try {
    const rows = db
      .prepare(
        "SELECT DISTINCT category FROM grammar ORDER BY category COLLATE NOCASE ASC"
      )
      .all() as Array<{ category: string }>;

    return rows.map((row) => row.category);
  } finally {
    db.close();
  }
}

export function Get_Grammar_Subcategories(
  lang: Supported_Language,
  category: string
): string[] {
  const db = Open_Language_DB(lang, "Grammar");

  try {
    const rows = db
      .prepare(
        `SELECT DISTINCT subcategory
         FROM grammar
         WHERE category = ?
         ORDER BY subcategory COLLATE NOCASE ASC`
      )
      .all(category) as Array<{ subcategory: string }>;

    return rows.map((row) => row.subcategory);
  } finally {
    db.close();
  }
}

/* -------------------------------------------------------------------------- */
/* Language Lessons API                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Returns lesson metadata and the original JSON string.
 * Use Get_Lesson_By_Slug when the parsed content is required.
 */
export function Get_Lessons(
  lang: Supported_Language,
  level?: string
): Lesson_Record[] {
  const db = Open_Language_DB(lang, "Lesson");

  try {
    if (level) {
      return db
        .prepare(
          "SELECT * FROM lessons WHERE level = ? ORDER BY slug COLLATE NOCASE ASC"
        )
        .all(level) as Lesson_Record[];
    }

    return db
      .prepare(
        "SELECT * FROM lessons ORDER BY level COLLATE NOCASE ASC, slug COLLATE NOCASE ASC"
      )
      .all() as Lesson_Record[];
  } finally {
    db.close();
  }
}

export function Get_Lesson_By_Slug(
  lang: Supported_Language,
  slug: string
): Lesson_With_Content | null {
  const db = Open_Language_DB(lang, "Lesson");

  try {
    const row = db
      .prepare("SELECT * FROM lessons WHERE slug = ?")
      .get(slug) as Lesson_Record | undefined;

    if (!row) return null;

    return {
      ...row,
      content: Parse_Lesson_Content(row.content_json, row.slug)
    };
  } finally {
    db.close();
  }
}

export function Get_Lesson_Levels(lang: Supported_Language): string[] {
  const db = Open_Language_DB(lang, "Lesson");

  try {
    const rows = db
      .prepare(
        "SELECT DISTINCT level FROM lessons ORDER BY level COLLATE NOCASE ASC"
      )
      .all() as Array<{ level: string }>;

    return rows.map((row) => row.level);
  } finally {
    db.close();
  }
}

/* -------------------------------------------------------------------------- */
/* Alphabet API                                                               */
/* -------------------------------------------------------------------------- */

/**
 * Alphabet databases are generated only for languages that have an
 * Alphabet source directory. In the supplied project this is Arabic.
 */
export function Get_Alphabet(
  lang: Supported_Language
): Alphabet_Record[] {
  const db = Open_Language_DB(lang, "Alphabet");

  try {
    return db
      .prepare("SELECT * FROM alphabet ORDER BY position ASC")
      .all() as Alphabet_Record[];
  } finally {
    db.close();
  }
}

export function Get_Alphabet_By_Position(
  lang: Supported_Language,
  position: number
): Alphabet_Record | null {
  const db = Open_Language_DB(lang, "Alphabet");

  try {
    const row = db
      .prepare("SELECT * FROM alphabet WHERE position = ?")
      .get(position) as Alphabet_Record | undefined;

    return row ?? null;
  } finally {
    db.close();
  }
}

/* -------------------------------------------------------------------------- */
/* Islam Lessons API                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Islam lessons are stored separately from language lessons:
 *   Asset/Corpus/Ilm/Islam/Lesson.db
 */
export function Get_Islam_Lessons(level?: string): Lesson_Record[] {
  const db = Open_Islam_Lesson_DB();

  try {
    if (level) {
      return db
        .prepare(
          "SELECT * FROM lessons WHERE level = ? ORDER BY slug COLLATE NOCASE ASC"
        )
        .all(level) as Lesson_Record[];
    }

    return db
      .prepare(
        "SELECT * FROM lessons ORDER BY level COLLATE NOCASE ASC, slug COLLATE NOCASE ASC"
      )
      .all() as Lesson_Record[];
  } finally {
    db.close();
  }
}

export function Get_Islam_Lesson_By_Slug(
  slug: string
): Lesson_With_Content | null {
  const db = Open_Islam_Lesson_DB();

  try {
    const row = db
      .prepare("SELECT * FROM lessons WHERE slug = ?")
      .get(slug) as Lesson_Record | undefined;

    if (!row) return null;

    return {
      ...row,
      content: Parse_Lesson_Content(row.content_json, row.slug)
    };
  } finally {
    db.close();
  }
}

export function Get_Islam_Lesson_Levels(): string[] {
  const db = Open_Islam_Lesson_DB();

  try {
    const rows = db
      .prepare(
        "SELECT DISTINCT level FROM lessons ORDER BY level COLLATE NOCASE ASC"
      )
      .all() as Array<{ level: string }>;

    return rows.map((row) => row.level);
  } finally {
    db.close();
  }
}
