import { useEffect, useState } from "react";
import { pick } from "../lib/i18n";
import type { Lang, SiteSummary } from "../types";
import { Icon } from "./Icon";

const AIRO = { hi: "https://www.godaddy.com/hi-in/airo/ai-builder", hd: "https://www.godaddy.com/hi-in/airo/ai-builder", en: "https://www.godaddy.com/en-in/airo/ai-builder/solutions" };

const COPY = {
  hi: {
    link: "GoDaddy Airo kya hai?", title: "Apni website, apne design se",
    godaddy: ["GoDaddy kya hai?", "Duniya ki sabse badi companies mein se ek, jo internet par naam aur websites deti hai. Lakhon chhote business iske saath hain."],
    airo: ["Airo kya hai?", "GoDaddy ka AI. Aap baat karti hain, aur woh aapki website ka poora roop banata hai: naya design, naye panne, sab aapki pasand se. Hindi mein bhi chalta hai, shuruaat free hai."],
    keep: "Aapki Saheli website free chalti rahegi. Airo sirf tab, jab aap chahein.",
    intro: "Airo ko ye bataiye (Saheli ne likh diya hai):", cta: "Copy karke Airo kholiye", copied: "Copy ho gaya! Airo mein paste kijiye.", close: "Baad mein",
  },
  hd: {
    link: "GoDaddy Airo क्या है?", title: "अपनी website, अपने design से",
    godaddy: ["GoDaddy क्या है?", "दुनिया की सबसे बड़ी companies में से एक, जो internet पर नाम और websites देती है। लाखों छोटे business इसके साथ हैं।"],
    airo: ["Airo क्या है?", "GoDaddy का AI। आप बात करती हैं, और वो आपकी website का पूरा रूप बनाता है: नया design, नए पन्ने, सब आपकी पसंद से। हिंदी में भी चलता है, शुरुआत मुफ़्त है।"],
    keep: "आपकी सहेली website मुफ़्त चलती रहेगी। Airo सिर्फ़ तब, जब आप चाहें।",
    intro: "Airo को ये बताइए (सहेली ने लिख दिया है):", cta: "Copy करके Airo खोलिए", copied: "Copy हो गया! Airo में paste कीजिए।", close: "बाद में",
  },
  en: {
    link: "What is GoDaddy Airo?", title: "Your website, your own design",
    godaddy: ["What is GoDaddy?", "One of the world's biggest companies for websites and internet names. Millions of small businesses use it."],
    airo: ["What is Airo?", "GoDaddy's AI. You talk to it and it shapes your whole website: new design, new pages, everything your way. Free to start."],
    keep: "Your Saheli website stays free. Airo only if and when you want it.",
    intro: "Tell Airo this (Saheli wrote it for you):", cta: "Copy and open Airo", copied: "Copied! Paste it in Airo.", close: "Later",
  },
};

/** A tilted-arrow link that opens a short, friendly explainer of GoDaddy and Airo, then hands her over to Airo
 *  with her business introduction already copied (Airo builds from a conversation). */
export function AiroGuide({ lang, site, onOpen }: { lang: Lang; site: SiteSummary; onOpen?: () => void }) {
  const t = pick(COPY, lang);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const intro = lang === "en"
    ? `My business is ${site.name}. ${site.tagline} My current website: ${site.url}. Please build me a new website with my own design.`
    : `Mera business ${site.name} hai. ${site.tagline} Meri abhi ki website: ${site.url}. Mujhe apne design ki nayi website banani hai.`;
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);
  async function go() {
    try { await navigator.clipboard.writeText(intro); setCopied(true); } catch { /* clipboard blocked: she can still read and type it */ }
    window.open(pick(AIRO, lang), "_blank", "noopener");
  }
  return (
    <>
      <button type="button" onClick={() => { onOpen?.(); setOpen(true); setCopied(false); }} className="mt-2 inline-flex items-center gap-1 font-semibold text-plum-700 underline underline-offset-2 hover:text-plum-800">
        {t.link}<Icon name="external" className="size-3.5" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/35 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="airo-title" onClick={() => setOpen(false)}>
          <div className="animate-rise w-full max-w-md rounded-[24px] bg-white p-6 shadow-lift" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <h2 id="airo-title" className="font-display text-[22px] leading-tight">{t.title}</h2>
              <button onClick={() => setOpen(false)} aria-label={t.close} className="grid size-8 shrink-0 place-items-center rounded-full text-muted hover:bg-plum-50"><Icon name="x" className="size-4" /></button>
            </div>
            {[t.godaddy, t.airo].map(([q, a], i) => (
              <div key={q} className="mt-4 flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-plum-50 text-plum-700"><Icon name={i ? "sparkle" : "globe"} className="size-4" /></span>
                <div><b className="block text-[15px]">{q}</b><p className="text-[14px] leading-relaxed text-muted">{a}</p></div>
              </div>
            ))}
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-leaf/10 px-3 py-2.5 text-[13.5px]"><Icon name="shield" className="mt-0.5 size-4 shrink-0 text-leaf" />{t.keep}</p>
            <p className="mt-4 text-xs font-semibold text-muted">{t.intro}</p>
            <p className="mt-1 rounded-xl border border-dashed border-plum-600/30 bg-ivory px-3 py-2.5 text-[13.5px] italic">{intro}</p>
            <button onClick={go} className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-plum-700 px-4 text-[15px] font-semibold text-ivory hover:bg-plum-800">
              {t.cta}<Icon name="external" className="size-4" /></button>
            {copied && <p className="mt-2 text-center text-sm font-semibold text-leaf" role="status">{t.copied}</p>}
            <button onClick={() => setOpen(false)} className="mt-1 w-full py-2 text-sm font-semibold text-muted hover:text-plum-700">{t.close}</button>
          </div>
        </div>
      )}
    </>
  );
}
