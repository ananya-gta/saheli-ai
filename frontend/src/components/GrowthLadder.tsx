import { pick } from "../lib/i18n";
import type { Lang } from "../types";
import { Icon } from "./Icon";
import { Card, Eyebrow } from "./ui";

export type Step = "name" | "email" | "design" | "payments";

const AIRO = { hi: "https://www.godaddy.com/hi-in/airo/ai-builder", hd: "https://www.godaddy.com/hi-in/airo/ai-builder", en: "https://www.godaddy.com/en-in/airo/ai-builder/solutions" };

const COPY = {
  hi: {
    eyebrow: "Aage badhiye", title: "Jab business bade, Saheli saath badhegi",
    sub: "Aapki Saheli website hamesha free chalti rahegi. Jab aap taiyaar hon, ye agle kadam hain. Har kharcha pehle dikhega, faisla aapka.",
    now: "Abhi ke liye sahi", ask: "Saheli se poochiye", open: "Raasta dekhiye",
    steps: {
      name: ["Apna naam internet par", "Jaise priyabakery.com. Customers ko lagta hai ye pakka business hai.", "lagbhag ₹900 saal bhar ka"],
      email: ["Apne naam ka email", "Jaise priya@priyabakery.com. Badi dukaanon aur hotels se order lene mein madad.", "daam pehle bataya jaayega"],
      design: ["Website ka poora roop apne haath mein", "Naya design, naye page, apni pasand se sab kuch. GoDaddy ka Airo isi ke liye hai, aur Hindi mein bhi hai.", "shuruaat free"],
      payments: ["Online payment apne aap", "Customer ka paisa aate hi order apne aap pakka ho jaaye.", "jab orders bahut ho jaayein"],
    },
  },
  hd: {
    eyebrow: "आगे बढ़िए", title: "जब business बढ़े, सहेली साथ बढ़ेगी",
    sub: "आपकी सहेली website हमेशा मुफ़्त चलती रहेगी। जब आप तैयार हों, ये अगले क़दम हैं। हर ख़र्चा पहले दिखेगा, फ़ैसला आपका।",
    now: "अभी के लिए सही", ask: "सहेली से पूछिए", open: "रास्ता देखिए",
    steps: {
      name: ["अपना नाम internet पर", "जैसे priyabakery.com। Customers को लगता है ये पक्का business है।", "लगभग ₹900 साल भर का"],
      email: ["अपने नाम का email", "जैसे priya@priyabakery.com। बड़ी दुकानों और होटलों से order लेने में मदद।", "दाम पहले बताया जाएगा"],
      design: ["Website का पूरा रूप अपने हाथ में", "नया design, नए पन्ने, अपनी पसंद से सब कुछ। GoDaddy का Airo इसी के लिए है, और हिंदी में भी है।", "शुरुआत मुफ़्त"],
      payments: ["Online payment अपने आप", "Customer का पैसा आते ही order अपने आप पक्का हो जाए।", "जब orders बहुत हो जाएँ"],
    },
  },
  en: {
    eyebrow: "Grow further", title: "As your business grows, Saheli grows with you",
    sub: "Your Saheli website stays free, always. When you're ready, these are the next steps. Every cost is shown first; the decision is yours.",
    now: "Right for you now", ask: "Ask Saheli", open: "Show me how",
    steps: {
      name: ["Your own name online", "Like priyabakery.com. Customers trust a business with its own name.", "about ₹900 a year"],
      email: ["Email in your business's name", "Like priya@priyabakery.com. Helps with orders from bigger shops and hotels.", "price shown first"],
      design: ["Shape your whole website yourself", "A new design, new pages, everything your way. GoDaddy's Airo is made for this.", "free to start"],
      payments: ["Online payments, automatically", "Orders confirm themselves as soon as the customer pays.", "when orders grow"],
    },
  },
};

const ICON: Record<Step, string> = { name: "globe", email: "inbox", design: "sparkle", payments: "wallet" };

/** The growth ladder: Saheli's free website first, then GoDaddy's products at the moment she needs each one. */
export function GrowthLadder({ lang, slug, focus = "name", onAsk }: { lang: Lang; slug: string; focus?: Step; onAsk?: (step: Step, title: string) => void }) {
  const t = pick(COPY, lang);
  const link: Partial<Record<Step, string>> = {
    name: `https://www.godaddy.com/en-in/domainsearch/find?domainToCheck=${encodeURIComponent(slug.replace(/-/g, "") + ".com")}`,
    design: pick(AIRO, lang),
  };
  return (
    <Card>
      <div id="grow" className="scroll-mt-24" />
      <Eyebrow tone="leaf">{t.eyebrow}</Eyebrow>
      <h3 className="font-display text-xl leading-snug">{t.title}</h3>
      <p className="mt-1 text-sm text-muted">{t.sub}</p>
      <ol className="mt-4 space-y-2.5">
        {(Object.keys(t.steps) as Step[]).map((k, i) => {
          const [title, desc, cost] = t.steps[k];
          const on = k === focus;
          return (
            <li key={k} className={`rounded-2xl border p-3 transition ${on ? "border-plum-600/40 bg-plum-50 shadow-card" : "border-line"}`}>
              <div className="flex items-start gap-3">
                <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${on ? "bg-plum-700 text-ivory" : "bg-cream text-plum-700"}`}><Icon name={ICON[k]} className="size-4" /></span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-2 font-semibold leading-snug"><span className="text-xs text-muted">{i + 1}.</span>{title}
                    {on && <span className="rounded-full bg-saffron px-2 py-0.5 text-[10.5px] font-bold text-ink">{t.now}</span>}</p>
                  <p className="mt-0.5 text-[13.5px] leading-relaxed text-muted">{desc}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-leaf">{cost}</span>
                    {link[k]
                      ? <a href={link[k]} target="_blank" rel="noopener" className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-plum-700 shadow-card hover:bg-plum-50">{t.open}<Icon name="external" className="size-3.5" /></a>
                      : <button onClick={() => onAsk?.(k, title)} className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-plum-700 shadow-card hover:bg-plum-50"><Icon name="chat" className="size-3.5" />{t.ask}</button>}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
