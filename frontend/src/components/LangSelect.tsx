import { LANGS } from "../lib/i18n";
import type { Lang } from "../types";
import { Icon } from "./Icon";

/** Hinglish / हिंदी / English. A native select: easy to tap on any phone and read by screen readers. */
export function LangSelect({ lang, setLang, compact = false }: { lang: Lang; setLang: (l: Lang) => void; compact?: boolean }) {
  return (
    <label className="relative inline-flex items-center rounded-xl border border-line bg-white text-xs font-semibold text-plum-700 transition focus-within:ring-4 focus-within:ring-plum-100 hover:border-plum-600/40">
      <span className="sr-only">Language / भाषा</span>
      <Icon name="globe" className="pointer-events-none absolute left-2.5 size-4" />
      <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}
        className={`cursor-pointer appearance-none bg-transparent py-2 pl-8 pr-7 focus:outline-none ${compact ? "w-[5.5rem] sm:w-auto" : ""}`}>
        {LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
      </select>
      <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-2 size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
    </label>
  );
}
