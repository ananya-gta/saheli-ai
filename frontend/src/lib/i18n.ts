import type { Lang } from "../types";

/** hi = Hinglish (Hindi in Roman letters), hd = Hindi in Devanagari, en = English. */
export const LANGS: { id: Lang; label: string; short: string }[] = [
  { id: "hi", label: "Hinglish", short: "HIN" },
  { id: "hd", label: "हिंदी", short: "हिं" },
  { id: "en", label: "English", short: "EN" },
];

/** Pick the copy for the app's language. Where no Devanagari copy is given, Hindi falls back to Hinglish. */
export const tx = <T,>(lang: Lang, hi: T, en: T, hd?: T): T => (lang === "en" ? en : lang === "hd" ? hd ?? hi : hi);

/** Any Hindi (Hinglish or Devanagari) — for voice and for code that only cares "Hindi or English". */
export const isHindi = (lang: Lang) => lang !== "en";

/** Copy tables keyed by language; a table without Devanagari copy shows Hinglish for हिंदी. */
type Copy<O> = O extends { hi: infer H; en: infer E } ? H | E | (O extends { hd: infer D } ? D : never) : never;
export const pick = <O extends { hi: unknown; en: unknown }>(table: O, lang: Lang): Copy<O> =>
  (lang === "en" ? table.en : lang === "hd" && "hd" in table ? (table as { hd: unknown }).hd : table.hi) as Copy<O>;
