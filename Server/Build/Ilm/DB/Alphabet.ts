import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import { AlphabetEntry } from "../Utility/Parse.js";

export function Build_Alphabet_DB(dbPath: string, entries: AlphabetEntry[]): void {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);

  const db = new Database(dbPath);

  db.exec(`
    CREATE TABLE alphabet (
      position INTEGER PRIMARY KEY,
      isolated TEXT NOT NULL,
      initial TEXT NOT NULL,
      medial TEXT NOT NULL,
      final TEXT NOT NULL,
      name TEXT NOT NULL
    );
  `);

  const insert = db.prepare(`
    INSERT INTO alphabet (position, isolated, initial, medial, final, name)
    VALUES (@position, @isolated, @initial, @medial, @final, @name)
  `);

  db.transaction((rows: AlphabetEntry[]) => rows.forEach((row) => insert.run(row)))(entries);
  db.close();
}
