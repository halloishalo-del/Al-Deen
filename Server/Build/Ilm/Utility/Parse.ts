import fs from "fs";
import path from "path";

export interface VocabularyEntry {
  slug: string;
  category: string;
  subcategory: string;
  title: string;
  description: string;
  plural?: string;
  diminutive?: string;
  conjugations?: string;
  exampleSentence?: string;
  pronunciation?: string;
  gender?: string;
}

type Field = "title" | "description" | "plural" | "diminutive" | "exampleSentence" | "pronunciation" | "gender";

// Field order in the JSON array, per language and array length.
const LAYOUTS: Record<string, Record<number, Field[]>> = {
  Arabic: {
    4: ["title", "description", "exampleSentence", "pronunciation"]
  },
  Dutch: {
    3: ["title", "description", "exampleSentence"],
    4: ["title", "description", "diminutive", "exampleSentence"],
    5: ["title", "description", "plural", "diminutive", "exampleSentence"],
    7: ["title", "description", "plural", "diminutive", "exampleSentence", "pronunciation", "gender"]
  },
  English: {
    3: ["title", "description", "exampleSentence"],
    4: ["title", "description", "plural", "exampleSentence"],
    5: ["title", "description", "plural", "exampleSentence", "pronunciation"],
    6: ["title", "description", "plural", "exampleSentence", "pronunciation", "gender"]
  }
};

export interface AlphabetEntry {
  position: number;
  isolated: string;
  initial: string;
  medial: string;
  final: string;
  name: string;
}

export interface GrammarEntry {
  slug: string;
  category: string;
  subcategory: string;
  term: string;
  ruleExplanation: string;
  exampleUsage: string;
}

export interface LessonEntry {
  slug: string;
  level: string;
  contentJson: string;
}

export function Walk_Directory(dir: string, fileList: string[] = []): string[] {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      Walk_Directory(fullPath, fileList);
    } else if (file.endsWith(".json")) {
      fileList.push(fullPath);
    }
  }

  return fileList;
}

export function Parse_Vocabulary_File(
  filePath: string,
  language: string,
  category: string,
  subcategory: string
): VocabularyEntry | null {
  try {
    const content: unknown = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    if (!Array.isArray(content) || !content[0]) {
      console.warn(`[Skip] Empty entry: ${filePath}`);
      return null;
    }

    const entry: VocabularyEntry = {
      slug: path.basename(filePath, ".json"),
      category,
      subcategory,
      title: "",
      description: ""
    };

    // Verbs: [title, description, { conjugations }, example]
    if (content.length === 4 && typeof content[2] === "object") {
      entry.title = String(content[0]);
      entry.description = String(content[1]);
      entry.conjugations = JSON.stringify(content[2]);
      entry.exampleSentence = String(content[3]);
      return entry;
    }

    const layout = LAYOUTS[language]?.[content.length];
    if (!layout) {
      console.warn(`[Skip] Unknown layout (${content.length} fields): ${filePath}`);
      return null;
    }

    layout.forEach((field, i) => {
      entry[field] = String(content[i]);
    });
    return entry;
  } catch (error) {
    console.error(`Error parsing Vocabulary file at ${filePath}:`, error);
    return null;
  }
}

export function Parse_Alphabet_File(filePath: string): AlphabetEntry | null {
  try {
    const [isolated, initial, medial, final, name] = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    return {
      position: Number(path.basename(filePath, ".json")),
      isolated,
      initial,
      medial,
      final,
      name
    };
  } catch (error) {
    console.error(`Error parsing Alphabet file at ${filePath}:`, error);
    return null;
  }
}

export function Parse_Grammar_File(
  filePath: string,
  category: string,
  subcategory: string
): GrammarEntry | null {
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const content = JSON.parse(raw);
    if (!content[0]) return null; // placeholder
    const slug = path.basename(filePath, ".json");

    return {
      slug,
      category,
      subcategory,
      term: content[0] ? String(content[0]) : "",
      ruleExplanation: content[1] ? String(content[1]) : "",
      exampleUsage: content[2] ? String(content[2]) : ""
    };
  } catch (error) {
    console.error(`Error parsing Grammar file at ${filePath}:`, error);
    return null;
  }
}

export function Parse_Lesson_File(filePath: string, level: string): LessonEntry | null {
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const content = JSON.parse(raw);
    const slug = path.basename(filePath, ".json");

    return {
      slug,
      level,
      contentJson: JSON.stringify(content)
    };
  } catch (error) {
    console.error(`Error parsing Lesson file at ${filePath}:`, error);
    return null;
  }
}