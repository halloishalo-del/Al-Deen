const ARABIC_INDIC = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const ROMAN_VALUES: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7 };

export function Parse_Level_Number(value: string): number {
  const normalized = value.trim().toUpperCase();
  if (ROMAN_VALUES[normalized]) return ROMAN_VALUES[normalized];
  const western = normalized.replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
  return /^\d+$/.test(western) ? Number(western) : Number.MAX_SAFE_INTEGER;
}

export function Format_Level_Number(value: string): string {
  const number = Parse_Level_Number(value);
  if (number >= 1 && number <= 7) return String(number).replace(/[0-9]/g, (digit) => ARABIC_INDIC[Number(digit)]);
  return value.replace(/[0-9]/g, (digit) => ARABIC_INDIC[Number(digit)]);
}
