import Express, { Request, Response } from "express";
import CORS from "cors";
import Path_Module from "path";
import File_System from "fs";
import Zlib_Module from "zlib";
import { pipeline as Pipeline_Stream } from "stream";
import { fileURLToPath as File_URL_To_Path } from "url";
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import OS from "os";

import {
  Fetch_Adiyah_Categories,
  Fetch_Adiyah_Category,
  Fetch_Article_Topics,
  Fetch_Article_Topic,
  Fetch_Names,
  Fetch_Pillars,
  Fetch_Prophets,
  Fetch_Schools,
} from "./API/Aid.js";
import { renderSurahRouter as Render_Surah_Router } from "./API/renderSurah.js";
import { searchRAG as Search_RAG } from "./API/RAG.js";

import {
  SUPPORTED_LANGUAGES as ILM_SUPPORTED_LANGUAGES,
  Get_Vocabulary as Get_Ilm_Vocabulary,
  Get_Vocabulary_By_Slug as Get_Ilm_Vocabulary_By_Slug,
  Search_Vocabulary as Search_Ilm_Vocabulary,
  Get_Vocabulary_Categories as Get_Ilm_Vocabulary_Categories,
  Get_Vocabulary_Subcategories as Get_Ilm_Vocabulary_Subcategories,
  Get_Grammar as Get_Ilm_Grammar,
  Get_Grammar_By_Slug as Get_Ilm_Grammar_By_Slug,
  Search_Grammar as Search_Ilm_Grammar,
  Get_Grammar_Categories as Get_Ilm_Grammar_Categories,
  Get_Grammar_Subcategories as Get_Ilm_Grammar_Subcategories,
  Get_Lessons as Get_Ilm_Lessons,
  Get_Lesson_By_Slug as Get_Ilm_Lesson_By_Slug,
  Get_Lesson_Levels as Get_Ilm_Lesson_Levels,
  Get_Alphabet as Get_Ilm_Alphabet,
  Get_Alphabet_By_Position as Get_Ilm_Alphabet_By_Position,
  Get_Islam_Lessons as Get_Islam_Lessons,
  Get_Islam_Lesson_By_Slug as Get_Islam_Lesson_By_Slug,
  Get_Islam_Lesson_Levels as Get_Islam_Lesson_Levels,
} from "./API/Ilm.js";

import {
  Fetch_Quran_Suwar,
  Fetch_Surah,
  Fetch_Surah_Translation,
  Fetch_Surah_Transliteration,
  Fetch_Page_Ranges,
  Fetch_Pages,
  Get_Available_Translations as Get_Quran_Translations,
  Get_Available_KBK_Translations as Get_Quran_KBK_Translations,
  Get_Available_Transliterations as Get_Quran_Transliterations,
  Get_Available_KBK_Transliterations as Get_Quran_KBK_Transliterations,
} from "./API/Quran.js";
import {
  Fetch_Chapters,
  Fetch_Chapter,
  Fetch_Narration,
  Fetch_Hadith_Translation,
  Fetch_Hadith_Transliteration,
  Get_Available_Collections,
  Get_Available_Translations as Get_Hadith_Translations,
  Get_Available_KBK_Translations as Get_Hadith_Word_By_Word_Translations,
  Get_Available_Transliterations as Get_Hadith_Transliterations,
  Get_Available_KBK_Transliterations as Get_Hadith_Word_By_Word_Transliterations,
} from "./API/Hadith.js";

const File_Name: string = File_URL_To_Path(import.meta.url);
const Directory_Name: string = Path_Module.dirname(File_Name);

const Asset_Corpus_Directory_Path: string = Path_Module.resolve(
  Directory_Name,
  "..",
  "Asset",
  "Corpus"
);

const Express_Application = Express();

Express_Application.use(
  CORS({
    origin: true,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  })
);
Express_Application.use(Express.json({ limit: "10mb" }));

// Expose static assets
Express_Application.use(
  "/assets/Corpus",
  Express.static(Path_Module.join(Directory_Name, "../Asset/Corpus"))
);

// ==========================================
// 1. DOWNLOAD ROUTE
// ==========================================
Express_Application.get("/API/Download/*splat", (Request_Object: Request, Response_Object: Response) => {
  try {
    const Splat = (Request_Object.params as Record<string, string | string[]>).splat ?? "";
    const Raw_Path_String = Array.isArray(Splat) ? Splat.join("/") : Splat;

    if (!Raw_Path_String) {
      return Response_Object.status(400).json({ error: "Path parameter is required." });
    }

    const Normalized_Path = Path_Module.normalize(Raw_Path_String).replace(/^(\.\.[\/\\])+/, '');
    const Target_File_Path = Path_Module.join(Asset_Corpus_Directory_Path, Normalized_Path);

    if (!Target_File_Path.startsWith(Asset_Corpus_Directory_Path)) {
      return Response_Object.status(403).json({ error: "Access denied." });
    }

    if (!File_System.existsSync(Target_File_Path) || !File_System.statSync(Target_File_Path).isFile()) {
      return Response_Object.status(404).json({ error: "Database file not found." });
    }

    const Target_File_Name = Path_Module.basename(Target_File_Path);

    Response_Object.setHeader("Content-Type", "application/octet-stream");
    Response_Object.setHeader("Content-Disposition", `attachment; filename="${Target_File_Name}.gz"`);
    Response_Object.setHeader("Content-Encoding", "gzip");

    const File_Read_Stream = File_System.createReadStream(Target_File_Path);
    const Gzip_Compression_Stream = Zlib_Module.createGzip({ level: 6 });

    Pipeline_Stream(File_Read_Stream, Gzip_Compression_Stream, Response_Object, (Error_Context) => {
      if (Error_Context) {
        console.error("[DOWNLOAD STREAM ERROR]", Error_Context);
        if (!Response_Object.headersSent) {
          Response_Object.status(500).json({ error: "Download failed." });
        } else {
          Response_Object.destroy();
        }
      }
    });
  } catch (Error_Context) {
    console.error("[DOWNLOAD ROUTE ERROR]", Error_Context);
    if (!Response_Object.headersSent) {
      Response_Object.status(500).json({ error: "Internal server error." });
    }
  }
});

// ==========================================
// 2. QURAN ROUTE
// ==========================================
Express_Application.get("/API/Quran", (Request_Object: Request, Response_Object: Response) => {
  try {
    const Query_Surah = Request_Object.query["Surah"];
    const Query_Font_Type = Request_Object.query["font-Type"] || "Standard";
    const Query_Segments = Request_Object.query["Segments"];
    const Query_Page_Raw = Request_Object.query["Page"];
    const Query_Word_By_Word = Request_Object.query["WBW"] === "true";

    const Query_Translation = Request_Object.query["Translation"];
    const Query_Transliteration = Request_Object.query["Transliteration"];

    const Query_Available_Translations = Request_Object.query["Available-Translations"];
    const Query_Available_Word_By_Word_Translations = Request_Object.query["Available-WBW-Translations"];
    const Query_Available_Transliterations = Request_Object.query["Available-Transliterations"];
    const Query_Available_Word_By_Word_Transliterations = Request_Object.query["Available-WBW-Transliterations"];

    if (Query_Available_Translations === "true") {
      const Available_Translations = Get_Quran_Translations(Asset_Corpus_Directory_Path);
      return Response_Object.json({ "Available-Translations": Available_Translations });
    }

    if (Query_Available_Word_By_Word_Translations === "true") {
      const Available_Word_By_Word_Translations = Get_Quran_KBK_Translations(Asset_Corpus_Directory_Path);
      return Response_Object.json({ "Available-WBW-Translations": Available_Word_By_Word_Translations });
    }

    if (Query_Available_Transliterations === "true") {
      const Available_Transliterations = Get_Quran_Transliterations(Asset_Corpus_Directory_Path);
      return Response_Object.json({ "Available-Transliterations": Available_Transliterations });
    }

    if (Query_Available_Word_By_Word_Transliterations === "true") {
      const Available_Word_By_Word_Transliterations = Get_Quran_KBK_Transliterations(Asset_Corpus_Directory_Path);
      return Response_Object.json({ "Available-WBW-Transliterations": Available_Word_By_Word_Transliterations });
    }

    if (Query_Segments === "true") {
      const Page_Segments = Fetch_Page_Ranges();
      return Response_Object.json({ "Page-Sections": Page_Segments });
    }

    if (Query_Page_Raw === "true") {
      const Raw_Pages = Fetch_Pages();
      return Response_Object.json({ "Pages": Raw_Pages });
    }

    if (Query_Surah) {
      const Surah_Number = Number(Query_Surah);

      if (isNaN(Surah_Number) || Surah_Number < 1 || Surah_Number > 114) {
        return Response_Object.status(400).json({ error: "Invalid Surah number. Must be between 1 and 114." });
      }

      const Target_Translations = Query_Translation
        ? Array.isArray(Query_Translation)
          ? (Query_Translation as string[])
          : [String(Query_Translation)]
        : [];

      const Target_Transliterations = Query_Transliteration
        ? Array.isArray(Query_Transliteration)
          ? (Query_Transliteration as string[])
          : [String(Query_Transliteration)]
        : [];

      if (Target_Translations.length > 0 || Target_Transliterations.length > 0) {
        const Response_Data: Record<string, any> = {};

        if (Target_Translations.length > 0) {
          const Translation_Data = Fetch_Surah_Translation(
            Surah_Number,
            Target_Translations,
            Query_Word_By_Word
          );
          Object.assign(Response_Data, Translation_Data);
        }

        if (Target_Transliterations.length > 0) {
          const Transliteration_Data = Fetch_Surah_Transliteration(
            Surah_Number,
            Target_Transliterations,
            Query_Word_By_Word
          );
          Object.assign(Response_Data, Transliteration_Data);
        }

        return Response_Object.json(Response_Data);
      }

      const Font_Type = String(Query_Font_Type);
      const Static_Surah = Fetch_Surah(Surah_Number, Font_Type);

      if (!Static_Surah) {
        return Response_Object.status(404).json({ error: "Surah not found." });
      }

      return Response_Object.json(Static_Surah);
    }

    const All_Surahs = Fetch_Quran_Suwar();
    return Response_Object.json(All_Surahs);
  } catch (Error_Context) {
    console.error("[SERVER ROUTE ERROR]", Error_Context);
    Response_Object.status(500).json({ error: "Internal server error." });
  }
});

// ==========================================
// 3. HADITH ROUTE
// ==========================================
Express_Application.get("/API/Hadith", (Request_Object: Request, Response_Object: Response) => {
  try {
    const Query_Collection_String = Request_Object.query["Collection"] as string | undefined;
    const Query_Chapter_Value = Request_Object.query["Chapter"];
    const Query_Hadith_Identifier_Value = Request_Object.query["ID"];
    const Is_Word_By_Word_Flag = Request_Object.query["WBW"] === "true";

    const Query_Translation_Value = Request_Object.query["Translation"];
    const Query_Transliteration_Value = Request_Object.query["Transliteration"];

    const Is_Available_Collections_Requested_Flag = Request_Object.query["Available-Collections"] === "true";
    const Is_Available_Translations_Requested_Flag = Request_Object.query["Available-Translations"] === "true";
    const Is_Available_Word_By_Word_Translations_Requested_Flag = Request_Object.query["Available-WBW-Translations"] === "true";
    const Is_Available_Transliterations_Requested_Flag = Request_Object.query["Available-Transliterations"] === "true";
    const Is_Available_Word_By_Word_Transliterations_Requested_Flag = Request_Object.query["Available-WBW-Transliterations"] === "true";

    if (Is_Available_Collections_Requested_Flag) {
      const Available_Collections_List = Get_Available_Collections(Asset_Corpus_Directory_Path);
      return Response_Object.json({ "Available-Collections": Available_Collections_List });
    }

    if (Is_Available_Translations_Requested_Flag) {
      const Available_Translations_List = Get_Hadith_Translations(Asset_Corpus_Directory_Path);
      return Response_Object.json({ "Available-Translations": Available_Translations_List });
    }

    if (Is_Available_Word_By_Word_Translations_Requested_Flag) {
      const Available_Word_By_Word_Translations_List = Get_Hadith_Word_By_Word_Translations(Asset_Corpus_Directory_Path);
      return Response_Object.json({ "Available-WBW-Translations": Available_Word_By_Word_Translations_List });
    }

    if (Is_Available_Transliterations_Requested_Flag) {
      const Available_Transliterations_List = Get_Hadith_Transliterations(Asset_Corpus_Directory_Path);
      return Response_Object.json({ "Available-Transliterations": Available_Transliterations_List });
    }

    if (Is_Available_Word_By_Word_Transliterations_Requested_Flag) {
      const Available_Word_By_Word_Transliterations_List = Get_Hadith_Word_By_Word_Transliterations(Asset_Corpus_Directory_Path);
      return Response_Object.json({ "Available-WBW-Transliterations": Available_Word_By_Word_Transliterations_List });
    }

    if (Query_Collection_String && Query_Hadith_Identifier_Value && (Query_Translation_Value || Query_Transliteration_Value)) {
      const Parsed_Hadith_Identifiers_List = Array.isArray(Query_Hadith_Identifier_Value)
        ? Query_Hadith_Identifier_Value.map(Number)
        : String(Query_Hadith_Identifier_Value).split(",").map(Number);

      const Target_Translations_List = Query_Translation_Value
        ? Array.isArray(Query_Translation_Value)
          ? (Query_Translation_Value as string[])
          : [String(Query_Translation_Value)]
        : [];

      const Target_Transliterations_List = Query_Transliteration_Value
        ? Array.isArray(Query_Transliteration_Value)
          ? (Query_Transliteration_Value as string[])
          : [String(Query_Transliteration_Value)]
        : [];

      const Consolidated_Response_Payload: Record<string, any> = {};

      if (Target_Translations_List.length > 0) {
        const Fetched_Translation_Data = Fetch_Hadith_Translation(
          Query_Collection_String,
          Parsed_Hadith_Identifiers_List,
          Target_Translations_List,
          Is_Word_By_Word_Flag
        );
        Object.assign(Consolidated_Response_Payload, Fetched_Translation_Data);
      }

      if (Target_Transliterations_List.length > 0) {
        const Fetched_Transliteration_Data = Fetch_Hadith_Transliteration(
          Query_Collection_String,
          Parsed_Hadith_Identifiers_List,
          Target_Transliterations_List,
          Is_Word_By_Word_Flag
        );
        Object.assign(Consolidated_Response_Payload, Fetched_Transliteration_Data);
      }

      return Response_Object.json(Consolidated_Response_Payload);
    }

    if (Query_Collection_String) {
      if (Query_Chapter_Value) {
        const Target_Chapter_Identifier_Number = Number(Query_Chapter_Value);
        const Fetched_Chapter_Data = Fetch_Chapter(Query_Collection_String, Target_Chapter_Identifier_Number);

        if (!Fetched_Chapter_Data) {
          return Response_Object.status(404).json({ error: "Chapter not found." });
        }

        return Response_Object.json(Fetched_Chapter_Data);
      }

      if (Query_Hadith_Identifier_Value) {
        const Target_Hadith_Identifier_Number = Number(Query_Hadith_Identifier_Value);
        const Fetched_Narration_Data = Fetch_Narration(Query_Collection_String, Target_Hadith_Identifier_Number);

        if (!Fetched_Narration_Data) {
          return Response_Object.status(404).json({ error: "Narration not found." });
        }

        return Response_Object.json(Fetched_Narration_Data);
      }

      const Fetched_Chapters_List = Fetch_Chapters(Query_Collection_String);
      return Response_Object.json({ Collection: Query_Collection_String, Chapters: Fetched_Chapters_List });
    }

    const Default_Available_Collections_List = Get_Available_Collections(Asset_Corpus_Directory_Path);
    return Response_Object.json({ "Available-Collections": Default_Available_Collections_List });
  } catch (Error_Context) {
    console.error("[HADITH ROUTE ERROR]", Error_Context);
    Response_Object.status(500).json({ error: "Internal server error." });
  }
});

// ==========================================
// 4. AID ROUTE
// ==========================================
Express_Application.get("/API/Aid", (Request_Object: Request, Response_Object: Response) => {
  try {
    const Query_Resource_String: string | undefined = (
      Request_Object.query["Resource"] as string
    )?.toLowerCase();
    const Query_Category_Identifier_Number: number | undefined = Request_Object.query[
      "Category"
    ]
      ? Number(Request_Object.query["Category"])
      : undefined;
    const Query_Topic_Identifier_Number: number | undefined = Request_Object.query[
      "Topic"
    ]
      ? Number(Request_Object.query["Topic"])
      : undefined;
    const Should_Include_Word_By_Word: boolean =
      Request_Object.query["WBW"] === "true";

    switch (Query_Resource_String) {
      case "dua": {
        if (Query_Category_Identifier_Number) {
          const Category_Data_Payload = Fetch_Adiyah_Category(
            Query_Category_Identifier_Number,
            Should_Include_Word_By_Word
          );
          if (!Category_Data_Payload) {
            return Response_Object.status(404).json({
              error: "Dua Category not found.",
            });
          }
          return Response_Object.json(Category_Data_Payload);
        }
        return Response_Object.json(Fetch_Adiyah_Categories());
      }

      case "articles": {
        if (Query_Topic_Identifier_Number) {
          const Topic_Data_Payload = Fetch_Article_Topic(Query_Topic_Identifier_Number);
          if (!Topic_Data_Payload) {
            return Response_Object.status(404).json({
              error: "Article topic not found.",
            });
          }
          return Response_Object.json(Topic_Data_Payload);
        }
        return Response_Object.json(Fetch_Article_Topics());
      }

      case "names": {
        return Response_Object.json(Fetch_Names());
      }

      case "pillars": {
        return Response_Object.json(Fetch_Pillars());
      }

      case "prophets": {
        return Response_Object.json(Fetch_Prophets());
      }

      case "schools": {
        return Response_Object.json(Fetch_Schools());
      }

      default: {
        return Response_Object.json({
          "Available-Resources": [
            "Dua",
            "Articles",
            "Names",
            "Pillars",
            "Prophets",
            "Schools",
          ],
        });
      }
    }
  } catch (Error_Context) {
    console.error("[AID ROUTE ERROR]", Error_Context);
    Response_Object.status(500).json({ error: "Internal server error." });
  }
});


// ==========================================
// 5. ILM ROUTE
// ==========================================
//
// Examples:
//   /API/Ilm
//   /API/Ilm?Resource=Vocabulary&Language=Dutch
//   /API/Ilm?Resource=Vocabulary&Language=Arabic&Category=Family
//   /API/Ilm?Resource=Vocabulary&Language=Arabic&Search=mother
//   /API/Ilm?Resource=Vocabulary&Language=Arabic&Slug=mother
//   /API/Ilm?Resource=Grammar&Language=English
//   /API/Ilm?Resource=Lessons&Language=English&Level=A1
//   /API/Ilm?Resource=Alphabet&Language=Arabic
//   /API/Ilm?Resource=Islam
//
Express_Application.get("/API/Ilm", (Request_Object: Request, Response_Object: Response) => {
  try {
    const Query_Resource = String(Request_Object.query["Resource"] ?? "").trim().toLowerCase();
    const Query_Language = String(Request_Object.query["Language"] ?? "").trim();
    const Query_Category = Request_Object.query["Category"]
      ? String(Request_Object.query["Category"]).trim()
      : undefined;
    const Query_Subcategory = Request_Object.query["Subcategory"]
      ? String(Request_Object.query["Subcategory"]).trim()
      : undefined;
    const Query_Slug = Request_Object.query["Slug"]
      ? String(Request_Object.query["Slug"]).trim()
      : undefined;
    const Query_Search = Request_Object.query["Search"]
      ? String(Request_Object.query["Search"]).trim()
      : undefined;
    const Query_Level = Request_Object.query["Level"]
      ? String(Request_Object.query["Level"]).trim()
      : undefined;
    const Query_Position_Raw = Request_Object.query["Position"];
    const Query_Available_Categories =
      Request_Object.query["Available-Categories"] === "true";
    const Query_Available_Subcategories =
      Request_Object.query["Available-Subcategories"] === "true";
    const Query_Available_Levels =
      Request_Object.query["Available-Levels"] === "true";

    const Is_Supported_Language = (
      Value: string
    ): Value is (typeof ILM_SUPPORTED_LANGUAGES)[number] =>
      ILM_SUPPORTED_LANGUAGES.some((Language) => Language === Value);

    const Require_Language = () => {
      if (!Query_Language || !Is_Supported_Language(Query_Language)) {
        Response_Object.status(400).json({
          error: "A valid Language parameter is required.",
          "Supported-Languages": ILM_SUPPORTED_LANGUAGES,
        });
        return null;
      }

      return Query_Language;
    };

    if (!Query_Resource) {
      return Response_Object.json({
        "Available-Resources": [
          "Vocabulary",
          "Grammar",
          "Lessons",
          "Alphabet",
          "Islam",
        ],
        "Supported-Languages": ILM_SUPPORTED_LANGUAGES,
        "Usage": {
          Vocabulary: "/API/Ilm?Resource=Vocabulary&Language=Dutch",
          Grammar: "/API/Ilm?Resource=Grammar&Language=English",
          Lessons: "/API/Ilm?Resource=Lessons&Language=English",
          Alphabet: "/API/Ilm?Resource=Alphabet&Language=Arabic",
          Islam: "/API/Ilm?Resource=Islam",
        },
      });
    }

    switch (Query_Resource) {
      case "vocabulary": {
        const Language = Require_Language();
        if (!Language) return;

        if (Query_Available_Categories) {
          return Response_Object.json({
            Resource: "Vocabulary",
            Language,
            Categories: Get_Ilm_Vocabulary_Categories(Language),
          });
        }

        if (Query_Available_Subcategories) {
          if (!Query_Category) {
            return Response_Object.status(400).json({
              error: "Category is required when requesting subcategories.",
            });
          }

          return Response_Object.json({
            Resource: "Vocabulary",
            Language,
            Category: Query_Category,
            Subcategories: Get_Ilm_Vocabulary_Subcategories(Language, Query_Category),
          });
        }

        if (Query_Slug) {
          const Vocabulary_Entry = Get_Ilm_Vocabulary_By_Slug(Language, Query_Slug);
          if (!Vocabulary_Entry) {
            return Response_Object.status(404).json({ error: "Vocabulary entry not found." });
          }
          return Response_Object.json(Vocabulary_Entry);
        }

        if (Query_Search) {
          return Response_Object.json(
            Search_Ilm_Vocabulary(Language, Query_Search, Query_Category, Query_Subcategory)
          );
        }

        return Response_Object.json(
          Get_Ilm_Vocabulary(Language, Query_Category, Query_Subcategory)
        );
      }

      case "grammar": {
        const Language = Require_Language();
        if (!Language) return;

        if (Query_Available_Categories) {
          return Response_Object.json({
            Resource: "Grammar",
            Language,
            Categories: Get_Ilm_Grammar_Categories(Language),
          });
        }

        if (Query_Available_Subcategories) {
          if (!Query_Category) {
            return Response_Object.status(400).json({
              error: "Category is required when requesting subcategories.",
            });
          }

          return Response_Object.json({
            Resource: "Grammar",
            Language,
            Category: Query_Category,
            Subcategories: Get_Ilm_Grammar_Subcategories(Language, Query_Category),
          });
        }

        if (Query_Slug) {
          const Grammar_Entry = Get_Ilm_Grammar_By_Slug(Language, Query_Slug);
          if (!Grammar_Entry) {
            return Response_Object.status(404).json({ error: "Grammar entry not found." });
          }
          return Response_Object.json(Grammar_Entry);
        }

        if (Query_Search) {
          return Response_Object.json(
            Search_Ilm_Grammar(Language, Query_Search, Query_Category, Query_Subcategory)
          );
        }

        return Response_Object.json(
          Get_Ilm_Grammar(Language, Query_Category, Query_Subcategory)
        );
      }

      case "lesson":
      case "lessons": {
        const Language = Require_Language();
        if (!Language) return;

        if (Query_Available_Levels) {
          return Response_Object.json({
            Resource: "Lessons",
            Language,
            Levels: Get_Ilm_Lesson_Levels(Language),
          });
        }

        if (Query_Slug) {
          const Lesson = Get_Ilm_Lesson_By_Slug(Language, Query_Slug);
          if (!Lesson) {
            return Response_Object.status(404).json({ error: "Lesson not found." });
          }
          return Response_Object.json(Lesson);
        }

        return Response_Object.json(Get_Ilm_Lessons(Language, Query_Level));
      }

      case "alphabet": {
        const Language = Require_Language();
        if (!Language) return;

        if (Query_Position_Raw !== undefined) {
          const Position = Number(Query_Position_Raw);
          if (!Number.isInteger(Position) || Position < 1) {
            return Response_Object.status(400).json({
              error: "Position must be a positive integer.",
            });
          }

          const Alphabet_Entry = Get_Ilm_Alphabet_By_Position(Language, Position);
          if (!Alphabet_Entry) {
            return Response_Object.status(404).json({ error: "Alphabet entry not found." });
          }
          return Response_Object.json(Alphabet_Entry);
        }

        return Response_Object.json(Get_Ilm_Alphabet(Language));
      }

      case "islam":
      case "islam-lessons": {
        if (Query_Available_Levels) {
          return Response_Object.json({
            Resource: "Islam",
            Levels: Get_Islam_Lesson_Levels(),
          });
        }

        if (Query_Slug) {
          const Lesson = Get_Islam_Lesson_By_Slug(Query_Slug);
          if (!Lesson) {
            return Response_Object.status(404).json({ error: "Islam lesson not found." });
          }
          return Response_Object.json(Lesson);
        }

        return Response_Object.json(Get_Islam_Lessons(Query_Level));
      }

      default:
        return Response_Object.status(400).json({
          error: "Unknown Ilm resource.",
          "Available-Resources": [
            "Vocabulary",
            "Grammar",
            "Lessons",
            "Alphabet",
            "Islam",
          ],
        });
    }
  } catch (Error_Context) {
    console.error("[ILM ROUTE ERROR]", Error_Context);
    return Response_Object.status(500).json({
      error: "Internal Ilm server error.",
    });
  }
});

// ==========================================
// 6. RAG ROUTE
// ==========================================
Express_Application.get("/API/RAG", async (Request_Object: Request, Response_Object: Response) => {
  try {
    const Query_String = (Request_Object.query["Query"] || Request_Object.query["Search"] || Request_Object.query["q"]) as string | undefined;
    const Result_Limit_Number = Request_Object.query["Limit"] || Request_Object.query["k"] ? Number(Request_Object.query["Limit"] || Request_Object.query["k"]) : 8;

    if (!Query_String || !Query_String.trim()) {
      return Response_Object.json([]);
    }

    const Search_Results_Array = await Search_RAG(Query_String.trim(), Result_Limit_Number);
    return Response_Object.json(Search_Results_Array);
  } catch (Error_Context) {
    console.error("[RAG ROUTE ERROR]", Error_Context);
    Response_Object.status(500).json({ error: "Internal RAG server error." });
  }
});

Express_Application.use("/api", Render_Surah_Router);

// ==========================================
// 8. HTTP & WEBSOCKET PROXY SERVER
// ==========================================
const HTTP_Server = createServer(Express_Application);

const WS_Server = new WebSocketServer({ server: HTTP_Server, path: "/API/STT" });

WS_Server.on("connection", (Client_Socket: WebSocket) => {
  console.log("🎙️ Client verbonden via WebSocket");

  const Python_ASR_Socket = new WebSocket("ws://127.0.0.1:8082");

  Python_ASR_Socket.on("open", () => {
    console.log("🔗 Verbinding met interne Python ASR (Poort 8082) tot stand gebracht");
  });

  Client_Socket.on("message", (Data_Buffer: Buffer) => {
    if (Python_ASR_Socket.readyState === WebSocket.OPEN) {
      Python_ASR_Socket.send(Data_Buffer);
    }
  });

  Python_ASR_Socket.on("message", (Response_Data: Buffer) => {
    if (Client_Socket.readyState === WebSocket.OPEN) {
      Client_Socket.send(Response_Data.toString());
    }
  });

  Client_Socket.on("close", () => {
    console.log("🔌 Client verbinding gesloten");
    if (Python_ASR_Socket.readyState === WebSocket.OPEN) {
      Python_ASR_Socket.close();
    }
  });

  Python_ASR_Socket.on("error", (Error_Context) => {
    console.error("❌ Fout in interne Python ASR verbinding:", Error_Context);
    if (Client_Socket.readyState === WebSocket.OPEN) {
      Client_Socket.close();
    }
  });
});

function Get_Network_IP(): string {
  const Interfaces = OS.networkInterfaces();
  for (const Name of Object.keys(Interfaces)) {
    for (const Interface of Interfaces[Name] || []) {
      if (Interface.family === 'IPv4' && !Interface.internal) {
        return Interface.address;
      }
    }
  }
  return '127.0.0.1';
}

const Server_Port_Number = process.env.PORT ? Number(process.env.PORT) : 8081;

HTTP_Server.listen(Server_Port_Number, () => {
  const Network_IP = Get_Network_IP();
  const Cyan = '\x1b[36m';
  const Bold = '\x1b[1m';
  const Dim = '\x1b[2m';
  const Reset = '\x1b[0m';

  console.log(`\n  ${Cyan}➜${Reset}  ${Bold}Local:${Reset}    ${Cyan}http://localhost:${Server_Port_Number}/${Reset}`);
  console.log(`  ${Cyan}➜${Reset}  ${Bold}Network:${Reset} ${Dim}http://${Network_IP}:${Server_Port_Number}/${Reset}\n`);
  console.log(`  ➜  STT WebSocket available at: ws://localhost:${Server_Port_Number}/API/STT`);
});