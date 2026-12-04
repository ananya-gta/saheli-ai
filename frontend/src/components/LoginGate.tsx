import { useEffect } from "react";
import { pick } from "../lib/i18n";
import type { Lang } from "../types";
import { Icon } from "./Icon";
import { LogoMark } from "./Logo";

const COPY = {
  hi: {
    eyebrow: "Free trial", title: "Aapki website bas ek kadam door hai",
    sub: "Apni website dekhne ke liye login kijiye, aur Saheli ke baaki features ka poora laabh uthaiye.",
    perks: [["globe", "Free website, live link ke saath"], ["camera", "Photos se product catalogue"], ["inbox", "Orders aur enquiries ek jagah"], ["trend", "Launch ke baad bhi Saheli saath"]],
    cta: "Login karke website banaiye", later: "Abhi nahi", keep: "Aapki baatcheet save hai. Login ke baad wahin se shuru.",
    slogan: "Aapka hunar, aapki pehchaan. Ab online.",
  },
  hd: {
    eyebrow: "Free trial", title: "आपकी website बस एक क़दम दूर है",
    sub: "अपनी website देखने के लिए login कीजिए, और सहेली के बाक़ी features का पूरा लाभ उठाइए।",
    perks: [["globe", "मुफ़्त website, live link के साथ"], ["camera", "Photos से product catalogue"], ["inbox", "Orders और enquiries एक जगह"], ["trend", "Launch के बाद भी सहेली साथ"]],
    cta: "Login करके website बनाइए", later: "अभी नहीं", keep: "आपकी बातचीत save है। Login के बाद वहीं से शुरू।",
    slogan: "आपका हुनर, आपकी पहचान। अब online।",
  },
  en: {
    eyebrow: "Free trial", title: "Your website is one step away",
    sub: "Log in to see your website, and unlock everything else Saheli can do for your business.",
    perks: [["globe", "A free website with a live link"], ["camera", "A product catalogue from your photos"], ["inbox", "Orders and enquiries in one place"], ["trend", "Saheli stays with you after launch"]],
    cta: "Log in to build my website", later: "Not now", keep: "Your conversation is saved. You'll pick up right where you left off.",
    slogan: "Your craft. Your identity. Now online.",
  },
};

/** Free-trial wall: the chat behind blurs and she is asked to log in to see (and build) her website. */
export function LoginGate({ lang, onLogin, onClose }: { lang: Lang; onLogin: () => void; onClose: () => void }) {
  const t = pick(COPY, lang);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/35 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="gate-title" onClick={onClose}>
      <div className="animate-rise relative w-full max-w-md overflow-hidden rounded-[28px] bg-white shadow-lift" onClick={(e) => e.stopPropagation()}>
        <div className="relative px-6 pb-5 pt-7 text-center" style={{ background: "linear-gradient(150deg,#5B1F4A,#7A2E63 55%,#B4475F)" }}>
          <button onClick={onClose} aria-label={t.later} className="absolute right-3 top-3 grid size-8 place-items-center rounded-full text-ivory/70 hover:bg-white/10 hover:text-ivory"><Icon name="x" className="size-4" /></button>
          <div className="mx-auto w-fit rounded-2xl bg-white/10 p-2"><LogoMark size={44} /></div>
          <span className="mt-4 inline-block rounded-full bg-saffron px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-ink">{t.eyebrow}</span>
          <h2 id="gate-title" className="mt-2 font-display text-[26px] leading-tight text-ivory">{t.title}</h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-ivory/80">{t.sub}</p>
        </div>
        <div className="px-6 pb-6 pt-5">
          <ul className="grid grid-cols-2 gap-2">
            {t.perks.map(([ic, x]) => (
              <li key={x} className="flex items-start gap-2 rounded-2xl bg-plum-50 px-3 py-2.5 text-[13px] font-medium leading-snug text-plum-700"><Icon name={ic} className="mt-0.5 size-4 shrink-0" />{x}</li>
            ))}
          </ul>
          <button onClick={onLogin} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-plum-700 px-4 text-[15.5px] font-semibold text-ivory shadow-lift transition hover:bg-plum-800 active:scale-[.99]">
            {t.cta}<Icon name="arrow" className="size-4" /></button>
          <button onClick={onClose} className="mt-2 w-full rounded-2xl px-4 py-2.5 text-sm font-semibold text-muted hover:text-plum-700">{t.later}</button>
          <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-xs text-muted"><Icon name="check" className="size-3.5 text-leaf" />{t.keep}</p>
          <p className="mt-4 text-center font-display text-[17px] italic text-plum-600">{t.slogan}</p>
        </div>
      </div>
    </div>
  );
}
