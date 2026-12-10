import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, type ApiError } from "../api";
import { compressImage } from "../lib/image";
import { speak, stopSpeaking, useVoiceInput } from "../lib/speech";
import { clear, load, save, uid } from "../lib/storage";
import type { ActivityItem, BuildResult, ChatMessage, DomainOption, Entry, Lang, Profile, ToolEvent } from "../types";
import { ApprovalCard, ExecutionLog, CatalogReview, DomainCards, PlanCard, ProfileCard, SuccessCard } from "./Cards";
import { Icon } from "./Icon";
import { LogoMark } from "./Logo";
import { Notice } from "./ui";
import { LoginGate } from "./LoginGate";
import { tx } from "../lib/i18n";

const STEPS: Record<Lang, string[]> = { hd: ["बातचीत", "प्रोफ़ाइल", "नाम", "मंज़ूरी", "Live"], hi: ["Baat", "Profile", "Naam", "Manzoori", "Live"], en: ["Chat", "Profile", "Name", "Approve", "Live"] };
const QUICK: Record<Lang, string[]> = {
  hd: ["मैं घर पर अचार बनाती हूँ", "मेरी होम बेकरी है", "मैं मेहंदी लगाती हूँ", "मैं ट्यूशन पढ़ाती हूँ", "मेरा बुटीक है"],
  hi: ["Main ghar par achaar banati hoon", "Meri home bakery hai", "Main mehendi artist hoon", "Main tuition padhati hoon", "Mera boutique hai"],
  en: ["I make pickles at home", "I run a home bakery", "I'm a mehendi artist", "I teach tuition classes", "I own a boutique"],
};
const greeting = (lang: Lang, name?: string | null) => lang === "hd"
  ? `नमस्ते${name ? ` ${name} जी` : ""}! मैं सहेली हूँ — आपकी business सहेली। आपके हुनर को हम मिलकर दुनिया तक पहुँचाएँगे: नाम, website, orders, सब। चलिए शुरू करते हैं — आप क्या बनाती या बेचती हैं?`
  : lang !== "en"
  ? `Namaste${name ? ` ${name} ji` : ""}! Main Saheli hoon — aapki business saheli. Aapka hunar hum milkar duniya tak pahunchayenge: naam, website, orders, sab. Chaliye shuru karte hain — aap kya banati ya bechti hain?`
  : `Namaste${name ? ` ${name}` : ""}! I'm Saheli — your business partner. Together we'll take your work to the world: a name, a website, orders, everything. Let's begin — what do you make or sell?`;

const GREETING_ID = "greeting"; // its text follows the language switch
const MAX_PHOTOS = 8; // same limit as the server (catalog.MAX_PHOTOS)

/** Each user's conversation is kept separately on this device; "guest" is the free trial before login. */
export const sessionKey = (userId: number | "guest") => `saheli.session.v3.${userId}`;
interface Session { entries: Entry[]; profile: Profile | null; }

/** Turns the agent's real tool calls into a readable log. Nothing is invented: labels are derived from
 *  the actual tool name, input and output returned by the backend. */
function activityFrom(events: ToolEvent[]): ActivityItem[] {
  const failedAt = (e: ToolEvent) => !!(e.output && (e.output.error || e.output.ok === false));
  return events.map((e, idx) => {
    const o = e.output ?? {}, i = e.input ?? {};
    const failed = failedAt(e);
    // recovery: the same tool succeeded later in this turn
    const recovered = failed && events.slice(idx + 1).some((x) => x.tool === e.tool && !failedAt(x));
    const raw = { input: i, output: o };
    const base = { tool: e.tool, failed: failed && !recovered, recovered, raw, error: failed ? String(o.error ?? "failed") : undefined };
    switch (e.tool) {
      case "save_business_profile": return { ...base, label: "Business profile saved", detail: [i.business_name, i.category, i.city].filter(Boolean).join(" · ") || undefined };
      case "suggest_domains": { const n = ((o as SuggestOutput).suggestions ?? []).length; return { ...base, tool: "suggest_domains → GoDaddy", label: "Searched GoDaddy for available names", detail: failed ? "GoDaddy didn't answer" : `${n} option${n === 1 ? "" : "s"} found` }; }
      case "check_domain": return { ...base, tool: "check_domain → GoDaddy", label: `Checked ${i.domain ?? "domain"}`, detail: failed ? "Check failed" : o.available ? "Available" : "Taken" };
      case "propose_website": return { ...base, checkpoint: !failed, label: failed ? "Website proposal rejected" : "Approval checkpoint — waiting for your yes", detail: failed ? String(o.error) : `${i.slug}.saheliai.com · free` };
      case "create_growth_plan": return { ...base, label: "Wrote a growth plan" };
      default: return { ...base, label: e.tool.replace(/_/g, " ") };
    }
  });
}

/** The build endpoint's real result, step by step (sitegen.build_site, then launch.verify). */
function buildActivity(site: BuildResult): ActivityItem[] {
  const v = site.verification;
  return [
    { tool: "sitegen.build_site", label: "Wrote content and built the website", detail: `${site.design.archetype} design · ${site.photos.count} photos`,
      raw: { design: site.design, photos: site.photos, integrations: site.integrations } },
    { tool: "publish", label: "Published to the free Saheli address", detail: site.url.replace(/^https?:\/\//, ""), raw: { url: site.url } },
    { tool: "launch.verify", label: v?.ok ? "Opened the live site and confirmed it works" : "Live check could not confirm the site",
      detail: v ? `${v.status ?? "no response"}${v.ms ? ` · ${v.ms} ms` : ""}` : "not run", failed: v ? !v.ok : true, error: v && !v.ok ? (v.error ?? `HTTP ${v.status}`) : undefined, raw: v ?? null },
  ];
}

/** Shapes of the GoDaddy tool outputs (backend godaddy.suggest_domains / check_availability). */
type Price = DomainOption["price"];
interface SuggestOutput { suggestions?: { domain: string; price?: Price }[] }
interface CheckOutput { domain?: string; available?: boolean; price?: Price; error?: string }

function domainsFrom(events: ToolEvent[]): DomainOption[] {
  const out: DomainOption[] = [];
  for (const e of events) {
    if (e.tool === "suggest_domains") for (const s of (e.output as SuggestOutput)?.suggestions ?? []) out.push({ domain: s.domain, available: true, price: s.price });
    const c = e.output as CheckOutput;
    if (e.tool === "check_domain" && c?.domain && !c.error) out.push({ domain: c.domain, available: !!c.available, price: c.price });
  }
  const seen = new Set<string>();
  return out.filter((d) => d.domain && !seen.has(d.domain) && seen.add(d.domain));
}

export function Chat({ lang, onDashboard, onLogin, resetKey, userId, userName, isAdmin = false }: { lang: Lang; onDashboard: () => void; onLogin?: () => void; resetKey: number; userId: number | null; userName?: string | null; isAdmin?: boolean }) {
  const guest = userId === null; // free trial: the whole conversation works; the website, photos and dashboard need a login
  const KEY = sessionKey(userId ?? "guest");
  const [gate, setGate] = useState(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- resetKey is the signal to re-read the saved session
  const initial = useMemo(() => load<Session>(KEY, { entries: [], profile: null }), [resetKey, KEY]);
  const [entries, setEntries] = useState<Entry[]>(initial.entries.length ? initial.entries : [{ kind: "msg", id: GREETING_ID, role: "assistant", content: greeting(lang, userName) }]);
  const [profile, setProfile] = useState<Profile | null>(initial.profile);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState<false | "thinking" | "photos">(false);
  const viaVoice = useRef(false);            // last message was spoken -> Saheli answers aloud
  const [speaking, setSpeaking] = useState(false);
  // the message whose speaker button was tapped: "loading" while the voice is fetched, "playing" while it speaks
  const [playing, setPlaying] = useState<{ id: string; state: "loading" | "playing" } | null>(null);
  const toggleSpeak = (id: string, text: string) => {
    if (playing?.id === id) { stopSpeaking(); setPlaying(null); return; }
    setSpeaking(false);
    setPlaying({ id, state: "loading" });
    const ok = speak(text, lang, () => setPlaying((p) => (p?.id === id ? null : p)), () => setPlaying((p) => (p?.id === id ? { id, state: "playing" } : p)));
    if (!ok) setPlaying(null);
  };
  const [logOpen, setLogOpen] = useState(false);
  const [buildError, setBuildError] = useState<string>();
  const endRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  // photos she has picked but not sent yet (WhatsApp-style tray: remove, add more, add a caption)
  const [staged, setStaged] = useState<{ key: string; file: File; url: string }[]>([]);
  const stagedRef = useRef(staged);
  stagedRef.current = staged;
  useEffect(() => () => stagedRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  /** Free trial: start a fresh conversation on this device (the old one is deleted from this browser). */
  const newChat = () => {
    if (busy) return;
    if (entries.length > 1 && !window.confirm(tx(lang, "Nayi baat shuru karein? Abhi wali baatcheet is browser se hat jaayegi.",
      "Start a new chat? The current conversation will be removed from this browser.",
      "नई बात शुरू करें? अभी वाली बातचीत इस browser से हट जाएगी।"))) return;
    stopSpeaking(); setSpeaking(false); setPlaying(null);
    staged.forEach((p) => URL.revokeObjectURL(p.url)); setStaged([]);
    clear(KEY);
    setProfile(null); setBuildError(undefined); setInput("");
    setEntries([{ kind: "msg", id: GREETING_ID, role: "assistant", content: greeting(lang, userName) }]);
  };

  const entriesRef = useRef(entries);
  useEffect(() => { entriesRef.current = entries; save(KEY, { entries, profile }); }, [entries, profile, KEY]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [entries.length, busy]);

  const history = (list: Entry[]): ChatMessage[] => {
    const msgs = list.filter((e): e is Extract<Entry, { kind: "msg" }> => e.kind === "msg").map((e) => ({ role: e.role, content: e.content }));
    while (msgs.length && msgs[0].role === "assistant") msgs.shift(); // API conversation starts with the user
    return msgs;
  };

  /** Sends the conversation so far to Saheli. Used for new messages and for "Dobara bhejiye" after a failure. */
  const run = useCallback(async (next: Entry[], extraProfile?: Profile | null) => {
    setBusy("thinking");
    try {
      const res = await api.chat(history(next), extraProfile ?? profile, lang, viaVoice.current);
      const add: Entry[] = [];
      const acts = activityFrom(res.events ?? []);
      if (acts.length) add.push({ kind: "activity", id: uid(), items: acts });
      if (res.reply) add.push({ kind: "msg", id: uid(), role: "assistant", content: res.reply });
      if (res.reply && viaVoice.current && speak(res.reply, lang, () => setSpeaking(false))) { setPlaying(null); setSpeaking(true); }
      viaVoice.current = false;
      const doms = domainsFrom(res.events ?? []);
      if (doms.length) add.push({ kind: "domains", id: uid(), domains: doms });
      // her details are shown once, right before she approves the website — not in the middle of the conversation
      if (res.approval) add.push({ kind: "profile", id: uid(), profile: res.profile ?? profile ?? {} }, { kind: "approval", id: uid(), approval: res.approval, status: "pending" });
      if (res.growth_plan) add.push({ kind: "plan", id: uid(), plan: res.growth_plan });
      if (res.profile) setProfile(res.profile);
      setEntries((cur) => [...cur, ...add]);
      if (guest && res.approval) setTimeout(() => setGate(true), 900); // she has reached the website: time to log in
    } catch (err) {
      const e = err as ApiError;
      if (guest && e.status === 401) { setGate(true); return; } // free-trial turns used up
      setEntries((cur) => [...cur, { kind: "error", id: uid(), message: e.message, retry: e.retryable === false ? undefined : "chat", code: e.code, requestId: e.requestId }]);
    } finally {
      setBusy(false);
    }
  }, [profile, lang, guest]);

  const send = useCallback(async (text: string, extraProfile?: Profile | null) => {
    const content = text.trim();
    if (!content || busy) return;
    const userEntry: Entry = { kind: "msg", id: uid(), role: "user", content };
    const next: Entry[] = [...entriesRef.current.filter((e) => e.kind !== "error"), userEntry];
    entriesRef.current = next;
    // functional update: keeps changes made just before sending (e.g. a card marked confirmed/done)
    setEntries((cur) => [...cur.filter((e) => e.kind !== "error"), userEntry]);
    setInput("");
    await run(next, extraProfile);
  }, [busy, run]);

  /** Retry the last turn without repeating her message. */
  const retry = useCallback(() => {
    if (busy) return;
    const next = entriesRef.current.filter((e) => e.kind !== "error");
    entriesRef.current = next;
    setEntries((cur) => cur.filter((e) => e.kind !== "error"));
    run(next);
  }, [busy, run]);

  const voice = useVoiceInput(lang, useCallback((t: string) => { viaVoice.current = true; send(t); }, [send]));
  const startListening = () => { stopSpeaking(); setSpeaking(false); setPlaying(null); voice.start(); };
  const allActivity = entries.flatMap((e) => (e.kind === "activity" ? e.items : []));

  /** Add picked photos to the tray (nothing is sent yet). */
  function stagePhotos(files: FileList | null) {
    if (files?.length) {
      const room = MAX_PHOTOS - stagedRef.current.length;
      const add = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, Math.max(0, room))
        .map((file) => ({ key: uid(), file, url: URL.createObjectURL(file) }));
      if (add.length) setStaged((cur) => [...cur, ...add]);
    }
    if (fileRef.current) fileRef.current.value = "";
  }

  function unstage(key: string) {
    setStaged((cur) => {
      const gone = cur.find((p) => p.key === key);
      if (gone) URL.revokeObjectURL(gone.url);
      return cur.filter((p) => p.key !== key);
    });
  }

  /** Send the tray: her photos (and caption) appear in the chat, then Saheli turns them into a catalogue. */
  async function sendPhotos(caption: string) {
    const list = stagedRef.current;
    if (!list.length || busy) return;
    const note = caption.trim();
    setStaged([]);
    setInput("");
    setBusy("photos");
    try {
      const images = await Promise.all(list.map((p) => compressImage(p.file)));
      list.forEach((p) => URL.revokeObjectURL(p.url));
      const up = await api.uploadPhotos(images);
      if (up.photo_ids.length) setEntries((cur) => [...cur, { kind: "photos", id: uid(), photoIds: up.photo_ids, caption: note || undefined }]);
      const ctx = [profile?.category, profile?.business_name, profile?.city, note && `owner's note: ${note}`].filter(Boolean).join(", ").slice(0, 500);
      const res = await api.analyze(up.photo_ids, ctx);
      const n = res.blocked ?? 0;
      if (n) setEntries((cur) => [...cur, { kind: "error", id: uid(), message: tx(lang, `${n} photo Saheli par nahi lag sakti thi, isliye hata di gayi. Hum sirf sabke liye theek aur kanooni cheezein dikhate hain.`, `${n} photo(s) can't go on Saheli, so they were removed. We only show things that are safe and legal for everyone.`, `${n} फ़ोटो सहेली पर नहीं लग सकती थी, इसलिए हटा दी गई। हम सिर्फ़ सबके लिए ठीक और क़ानूनी चीज़ें दिखाते हैं।`) }]);
      if (!res.items.length && n) return;
      if (!res.items.length) throw new Error(tx(lang, "Photos mein koi product nahi dikha. Product ko roshni mein, paas se kheenchiye.", "No product found in the photos. Take them closer, in good light."));
      setEntries((cur) => [...cur, { kind: "catalog", id: uid(), items: res.items }]);
      if (up.errors.length) setEntries((cur) => [...cur, { kind: "error", id: uid(), message: tx(lang, `${up.errors.length} photo nahi chal paayi: ${up.errors[0].error}`, `${up.errors.length} photo(s) couldn't be used: ${up.errors[0].error}`) }]);
    } catch (err) {
      setEntries((cur) => [...cur, { kind: "error", id: uid(), message: (err as Error).message }]);
    } finally {
      setBusy(false);
    }
  }

  const submit = () => { viaVoice.current = false; if (staged.length) sendPhotos(input); else send(input); };

  function catalogDone(entryId: string, rows: { name: string; price_inr?: number; unit?: string; photo_id: string; category: string }[]) {
    const existing = profile?.products ?? [];
    const merged: Profile = { ...(profile ?? {}), products: [...existing.filter((p) => !rows.some((r) => r.name.toLowerCase() === p.name.toLowerCase())), ...rows] };
    setProfile(merged);
    setEntries((cur) => cur.map((e) => (e.id === entryId && e.kind === "catalog" ? { ...e, done: true } : e)));
    const summary = tx(lang, "Maine photos se ye products add kiye hain: ", "I added these products from photos: ") + rows.map((r) => `${r.name}${r.unit ? ` (${r.unit})` : ""} — ₹${r.price_inr}`).join("; ") + ".";
    send(summary, merged);
  }

  async function approve(entryId: string) {
    if (guest) { setGate(true); return; }
    const entry = entries.find((e) => e.id === entryId);
    if (!entry || entry.kind !== "approval" || !profile) return;
    setBuildError(undefined);
    setEntries((cur) => cur.map((e) => (e.id === entryId && e.kind === "approval" ? { ...e, status: "building" } : e)));
    try {
      const site = await api.build(entry.approval.slug, profile, lang);
      setEntries((cur) => [...cur.map((e) => (e.id === entryId && e.kind === "approval" ? { ...e, status: "done" as const } : e)),
        { kind: "activity", id: uid(), items: buildActivity(site) },
        { kind: "site", id: uid(), site },
        { kind: "msg", id: uid(), role: "assistant", content: tx(lang,
          `Aapki website live ho gayi! ${site.content.business_name} ab poori duniya ke liye khuli hai. Chaliye, ab customers tak pahunchte hain — link apne WhatsApp contacts aur status par bhejiye. Kuch badalna ho to Dashboard se bas bol dijiye.`,
          `Your website is live! ${site.content.business_name} is now open to the world. Let's reach customers — share the link with your WhatsApp contacts and status. To change anything, just tell the Dashboard.`,
          `आपकी website live हो गई! ${site.content.business_name} अब पूरी दुनिया के लिए खुली है। चलिए, अब customers तक पहुँचते हैं — link अपने WhatsApp contacts और status पर भेजिए। कुछ बदलना हो तो Dashboard से बस बोल दीजिए।`) }]);
    } catch (err) {
      setBuildError((err as Error).message);
      setEntries((cur) => cur.map((e) => (e.id === entryId && e.kind === "approval" ? { ...e, status: "pending" } : e)));
    }
  }

  const step = useMemo(() => {
    const has = (k: Entry["kind"]) => entries.some((e) => e.kind === k);
    if (has("site")) return 5;
    if (has("approval")) return 3;
    if (has("domains")) return 2;
    if (profile) return 1;
    return 0;
  }, [entries, profile]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* progress */}
      <div className="border-b border-line bg-ivory/90 px-4 py-2.5 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
        <ol className="flex min-w-0 flex-1 items-center gap-1.5" aria-label="Progress">
          {STEPS[lang].map((s, i) => (
            <li key={s} className="flex flex-1 items-center gap-1.5">
              <span className={`grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold transition
                ${i < step ? "bg-leaf text-white" : i === step ? "bg-plum-700 text-white" : "bg-sand text-muted"}`}>{i < step ? "✓" : i + 1}</span>
              <span className={`hidden truncate text-xs sm:inline ${i === step ? "font-semibold text-plum-700" : "text-muted"}`}>{s}</span>
              {i < STEPS[lang].length - 1 && <span className={`h-px flex-1 ${i < step ? "bg-leaf" : "bg-line"}`} />}
            </li>
          ))}
        </ol>
        <button onClick={() => setLogOpen(true)} className="shrink-0 rounded-lg border border-line bg-white px-2 py-1 font-mono text-[10.5px] text-muted hover:text-plum-700" title="Developer execution log">log · {allActivity.length}</button>
        </div>
      </div>

      {guest && (
        <button onClick={() => setGate(true)} className="flex items-center justify-center gap-2 border-b border-saffron/30 px-4 py-2 text-[12.5px] font-semibold text-plum-700" style={{ background: "linear-gradient(90deg,#FFF6E6,#FCEFF1)" }}>
          <Icon name="sparkle" className="size-3.5 text-saffron" />
          {tx(lang, "Free trial chal raha hai · website banane ke liye login kijiye", "You're on the free trial · log in to build your website", "Free trial चल रहा है · website बनाने के लिए login कीजिए")}
          <span className="underline underline-offset-2">{tx(lang, "Login", "Log in", "Login")}</span>
        </button>
      )}
      {guest && entries.length > 1 && (
        <div className="flex justify-center border-b border-line bg-ivory px-4 py-1.5">
          <button onClick={newChat} disabled={!!busy} className="flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-semibold text-plum-700 hover:bg-plum-50 disabled:opacity-50">
            <Icon name="plus" className="size-3.5" />
            {tx(lang, "Nayi baat shuru karein", "Start a new chat", "नई बात शुरू करें")}
          </button>
        </div>
      )}

      {/* timeline */}
      <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-5">
        <div className="mx-auto flex min-w-0 max-w-2xl flex-col gap-3">
          {entries.map((e) => {
            switch (e.kind) {
              case "msg":
                return e.role === "assistant" ? (
                  <div key={e.id} className="animate-rise flex items-end gap-2">
                    <LogoMark size={32} />
                    <div className="min-w-0 max-w-[85%] break-words rounded-2xl rounded-bl-md border border-line bg-white px-4 py-2.5 text-[15.5px] leading-relaxed shadow-card">
                      <Rich text={e.id === GREETING_ID ? greeting(lang, userName) : e.content} />
                    </div>
                    <button onClick={() => toggleSpeak(e.id, e.id === GREETING_ID ? greeting(lang, userName) : e.content)}
                      aria-label={playing?.id === e.id ? tx(lang, "Roko", "Stop", "रोकिए") : tx(lang, "Sunao", "Listen", "सुनिए")} title={playing?.id === e.id ? tx(lang, "Roko", "Stop", "रोकिए") : tx(lang, "Sunao", "Listen", "सुनिए")}
                      className={`mb-1 grid size-8 shrink-0 place-items-center rounded-full transition ${playing?.id === e.id ? "bg-plum-700 text-ivory" : "text-muted hover:bg-plum-50 hover:text-plum-700"}`}>
                      {playing?.id === e.id
                        ? playing.state === "loading"
                          ? <span className="size-3.5 animate-spin rounded-full border-2 border-ivory/40 border-t-ivory" />
                          : <span className="size-2.5 rounded-[2px] bg-ivory" />
                        : <Icon name="speaker" className="size-4" />}
                    </button>
                  </div>
                ) : (
                  <div key={e.id} className="animate-rise ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-plum-700 px-4 py-2.5 text-[15.5px] leading-relaxed text-ivory">{e.content}</div>
                );
              case "profile": return <ProfileCard key={e.id} profile={e.profile} compact lang={lang} />;
              case "domains": return <DomainCards key={e.id} lang={lang} domains={e.domains} onPick={(d) => send(tx(lang, `Mujhe ${d} pasand hai`, `I like ${d}`, `मुझे ${d} पसंद है`))} />;
              case "photos": return (
                <div key={e.id} className="animate-rise ml-auto w-[min(85%,320px)] overflow-hidden rounded-2xl rounded-br-md bg-plum-700 p-1.5 text-ivory">
                  <div className={`grid gap-1 ${e.photoIds.length > 1 ? "grid-cols-2" : ""}`}>
                    {e.photoIds.slice(0, 4).map((pid, k) => (
                      <div key={pid} className="relative aspect-square overflow-hidden rounded-xl bg-plum-800">
                        <img src={api.photoUrl(pid)} alt="" className="size-full object-cover" />
                        {k === 3 && e.photoIds.length > 4 && <span className="absolute inset-0 grid place-items-center bg-black/45 text-xl font-semibold">+{e.photoIds.length - 4}</span>}
                      </div>
                    ))}
                  </div>
                  {e.caption && <p className="whitespace-pre-wrap break-words px-2.5 pb-1.5 pt-2 text-[15.5px] leading-relaxed">{e.caption}</p>}
                </div>
              );
              case "catalog": return <CatalogReview key={e.id} lang={lang} items={e.items} business={profile?.business_name} done={e.done} onDone={(rows) => catalogDone(e.id, rows)} />;
              case "approval": return <ApprovalCard key={e.id} lang={lang} approval={e.approval} status={e.status} error={e.status === "pending" ? buildError : undefined}
                onApprove={() => approve(e.id)} onDecline={() => { setEntries((cur) => cur.map((x) => (x.id === e.id && x.kind === "approval" ? { ...x, status: "declined" } : x))); send(tx(lang, "Mujhe koi doosra naam chahiye", "I'd like a different name", "मुझे कोई दूसरा नाम चाहिए")); }} />;
              case "site": return <SuccessCard key={e.id} lang={lang} site={e.site} onDashboard={onDashboard} />;
              case "activity": return null; // tool calls stay in the "log" panel, not in her conversation
              case "plan": return <PlanCard key={e.id} plan={e.plan} />;
              case "error": return (
                <div key={e.id} className="animate-rise" role="alert">
                  <Notice tone="error">
                    <span className="block">{e.message}</span>
                    <span className="mt-2 flex flex-wrap items-center gap-3">
                      {e.retry && <button onClick={retry} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-plum-700 shadow-card"><Icon name="refresh" className="size-4" />{tx(lang, "Dobara bhejiye", "Try again", "दोबारा भेजिए")}</button>}
                      {e.requestId && <span className="font-mono text-[11px] text-muted">ref {e.requestId}</span>}
                    </span>
                  </Notice>
                </div>);
            }
          })}

          {entries.length === 1 && (
            <div className="animate-rise flex flex-wrap gap-2 pl-10">
              {QUICK[lang].map((q) => <button key={q} onClick={() => send(q)} className="rounded-full border border-plum-600/30 bg-white px-3.5 py-2 text-sm font-medium text-plum-700 transition hover:bg-plum-50">{q}</button>)}
            </div>
          )}

          {busy && (
            <div className="animate-rise flex items-end gap-2">
              <LogoMark size={32} />
              <div className="rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3 shadow-card">
                {busy === "photos" ? <span className="text-sm text-muted">{tx(lang, "Aapke products dekh rahi hoon…", "Looking at your photos…", "आपके products देख रही हूँ…")}</span> :
                  <span className="flex items-center gap-2.5 text-sm text-muted" role="status"><span className="flex gap-1">{[0, 1, 2].map((k) => <span key={k} className="size-2 animate-bounce rounded-full bg-plum-600/60" style={{ animationDelay: `${k * 0.15}s` }} />)}</span>{tx(lang, "Samajh rahi hoon…", "Thinking…", "समझ रही हूँ…")}</span>}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
      </main>

      {/* speaking state */}
      {speaking && !voice.listening && (
        <div className="animate-rise border-t border-line bg-plum-50 px-4 py-3" role="status">
          <div className="mx-auto flex max-w-2xl items-center gap-3">
            <LogoMark size={32} />
            <div className="hidden h-4 items-center gap-1 sm:flex" aria-hidden="true">{Array.from({ length: 10 }).map((_, k) => <span key={k} className="h-full w-1 origin-center animate-bar rounded-full bg-plum-600/70" style={{ animationDelay: `${(k % 5) * 0.11}s` }} />)}</div>
            <p className="min-w-0 flex-1 truncate text-sm font-medium text-plum-700">{tx(lang, "Saheli bol rahi hai…", "Saheli is speaking…", "सहेली बोल रही है…")}</p>
            <button onClick={() => { stopSpeaking(); setSpeaking(false); setPlaying(null); }} className="shrink-0 whitespace-nowrap rounded-xl border border-plum-100 bg-white px-3 py-1.5 text-sm font-semibold text-plum-700">{tx(lang, "Roko", "Stop", "रोकिए")}</button>
            <button onClick={startListening} className="shrink-0 whitespace-nowrap rounded-xl bg-plum-700 px-3 py-1.5 text-sm font-semibold text-ivory">{tx(lang, "Jawab boliye", "Reply", "जवाब बोलिए")}</button>
          </div>
        </div>
      )}

      {gate && <LoginGate lang={lang} onClose={() => setGate(false)} onLogin={() => { setGate(false); onLogin?.(); }} />}

      {/* developer execution log: every real tool call this session, with raw input/output */}
      {logOpen && <ExecutionLog items={allActivity} onClose={() => setLogOpen(false)} isAdmin={isAdmin} />}

      {/* listening overlay */}
      {voice.listening && (
        <div className="animate-rise border-t border-line bg-white px-4 py-4">
          <div className="mx-auto flex max-w-2xl items-center gap-4">
            <div className="relative grid size-14 shrink-0 place-items-center">
              <span className="absolute inset-0 animate-ring rounded-full bg-rose/30" />
              <span className="absolute inset-0 animate-ring rounded-full bg-rose/20 [animation-delay:.6s]" />
              <span className="relative grid size-14 place-items-center rounded-full bg-rose text-white"><Icon name="mic" className="size-6" /></span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex h-5 items-center gap-1" aria-hidden="true">{Array.from({ length: 14 }).map((_, k) => <span key={k} className="h-full w-1 origin-center animate-bar rounded-full bg-rose/70" style={{ animationDelay: `${(k % 7) * 0.09}s` }} />)}</div>
              <p className="mt-1 truncate text-[15px]">{voice.interim || (tx(lang, "Sun rahi hoon… boliye", "Listening… go ahead", "सुन रही हूँ… बोलिए"))}</p>
            </div>
            <button onClick={voice.stop} className="rounded-xl border border-line px-3 py-2 text-sm font-semibold">{tx(lang, "Ho gaya", "Done", "हो गया")}</button>
          </div>
        </div>
      )}

      {/* composer */}
      <div className="border-t border-line bg-ivory px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
        {voice.error && <div className="mx-auto mb-2 max-w-2xl"><Notice tone="warn">{voice.error}</Notice></div>}
        {staged.length > 0 && (
          <div className="animate-rise mx-auto mb-2 max-w-2xl rounded-2xl border border-line bg-white p-2.5 shadow-card">
            <div className="mb-2 flex items-center justify-between px-1 text-xs text-muted">
              <span>{tx(lang, `${staged.length}/${MAX_PHOTOS} photos chuni · caption likhkar bhejiye`, `${staged.length}/${MAX_PHOTOS} photos selected · add a caption and send`, `${staged.length}/${MAX_PHOTOS} photos चुनीं · caption लिखकर भेजिए`)}</span>
              <button type="button" onClick={() => { staged.forEach((p) => URL.revokeObjectURL(p.url)); setStaged([]); }} className="font-semibold text-rose hover:underline">{tx(lang, "Sab hatao", "Clear all", "सब हटाइए")}</button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {staged.map((p) => (
                <div key={p.key} className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-line">
                  <img src={p.url} alt="" className="size-full object-cover" />
                  <button type="button" onClick={() => unstage(p.key)} aria-label={tx(lang, "Photo hatao", "Remove photo")}
                    className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80"><Icon name="x" className="size-3.5" /></button>
                </div>
              ))}
              {staged.length < MAX_PHOTOS && (
                <button type="button" onClick={() => fileRef.current?.click()} aria-label={tx(lang, "Aur photo jodo", "Add more photos")}
                  className="grid size-20 shrink-0 place-items-center rounded-xl border-2 border-dashed border-line text-plum-700 hover:bg-plum-50"><Icon name="plus" className="size-6" /></button>
              )}
            </div>
          </div>
        )}
        <form className="mx-auto flex max-w-2xl items-end gap-2" onSubmit={(ev) => { ev.preventDefault(); submit(); }}>
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(ev) => stagePhotos(ev.target.files)} />
          <button type="button" onClick={() => (guest ? setGate(true) : fileRef.current?.click())} disabled={!!busy || staged.length >= MAX_PHOTOS} aria-label="Product photos"
            className="grid size-12 shrink-0 place-items-center rounded-2xl border border-line bg-white text-plum-700 transition hover:bg-plum-50 disabled:opacity-50"><Icon name="camera" /></button>
          <div className="flex min-h-12 flex-1 items-center rounded-2xl border border-line bg-white px-3 focus-within:border-plum-600 focus-within:ring-4 focus-within:ring-plum-100">
            <textarea rows={1} value={input} onChange={(ev) => setInput(ev.target.value)}
              placeholder={staged.length ? tx(lang, "Caption likhiye (zaroori nahi)…", "Add a caption (optional)…", "Caption लिखिए (ज़रूरी नहीं)…") : tx(lang, "Likhiye, ya mic dabakar boliye…", "Type, or tap the mic to speak…", "लिखिए, या mic दबाकर बोलिए…")}
              onKeyDown={(ev) => { if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); submit(); } }}
              className="max-h-32 w-full resize-none bg-transparent py-3 text-[15.5px] placeholder:text-muted/80 focus:outline-none" />
            {(input.trim() || staged.length > 0) && <button type="submit" disabled={!!busy} aria-label="Bhejo" className="ml-1 grid size-9 shrink-0 place-items-center rounded-xl bg-plum-700 text-ivory disabled:opacity-50"><Icon name="send" className="size-4" /></button>}
          </div>
          <button type="button" onClick={voice.listening ? voice.stop : startListening} disabled={!!busy} aria-label={lang !== "en" ? "Bol kar likhiye" : "Speak"}
            className={`grid size-12 shrink-0 place-items-center rounded-2xl text-white shadow-lift transition disabled:opacity-50 ${voice.listening ? "bg-rose" : "bg-plum-700 hover:bg-plum-800"}`}><Icon name="mic" /></button>
        </form>
      </div>
    </div>
  );
}

/** Renders **bold** safely (no HTML injection). */
function Rich({ text }: { text: string }) {
  return <>{text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i} className="font-semibold">{part}</strong> : <span key={i} className="whitespace-pre-wrap">{part}</span>))}</>;
}
