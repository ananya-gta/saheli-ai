import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { api } from "../api";
import { compressImage } from "../lib/image";
import { tx } from "../lib/i18n";
import { speak, stopSpeaking, useVoiceInput } from "../lib/speech";
import type { AssistOutput, AssistTask, CatalogItem, Enquiry, Lang, Order, OrderStats, Readiness, SiteSummary } from "../types";
import { CatalogReview } from "./Cards";
import { AiroGuide } from "./AiroGuide";
import { GrowthLadder, type Step } from "./GrowthLadder";
import { Icon } from "./Icon";
import { ScaledFrame } from "./ScaledFrame";
import { Button, Card, Eyebrow, Notice, Pill, ScoreRing } from "./ui";

export function Dashboard({ lang, onNew, onChat }: { lang: Lang; onNew: () => void; onChat: () => void }) {
  const [sites, setSites] = useState<SiteSummary[] | null>(null);
  const [error, setError] = useState<string>();
  const [active, setActive] = useState<string | null>(() => dashPath().slug); // null = the list of her websites
  useEffect(() => {  // back/forward between the list and a website
    const onPop = () => setActive(dashPath().slug);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const refresh = useCallback(() => {
    api.sites().then((r) => setSites(r.sites)).catch((e) => setError(e.message));
  }, []);
  useEffect(refresh, [refresh]);
  const open = (slug: string | null) => {
    setActive(slug); history.pushState(null, "", slug ? `#/dashboard/${slug}` : "#/dashboard");
    document.getElementById("dash-top")?.scrollIntoView();
  };

  const site = sites?.find((s) => s.slug === active) ?? null;
  // a saved address for a website she no longer has: show the list
  useEffect(() => { if (sites && active && !site) { setActive(null); history.replaceState(null, "", "#/dashboard"); } }, [sites, active, site]);

  return (
    <div className="flex-1 overflow-y-auto overflow-x-hidden">
      <div id="dash-top" className={`mx-auto max-w-6xl px-4 sm:px-6 ${site ? "pb-28 pt-4 lg:pb-8 lg:pt-6" : "py-6"}`}>
        {site ? (
          <SiteDetail key={site.slug} site={site} lang={lang} onChanged={refresh} onBack={() => open(null)} />
        ) : (
          <>
            <div className="mb-5">
              <Eyebrow>Dashboard</Eyebrow>
              <h1 className="font-display text-3xl">{tx(lang, "Meri websites", "My websites")}</h1>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button icon="sparkle" onClick={onNew}>{tx(lang, "Nayi website", "New website")}</Button>
                <Button variant="secondary" icon="chat" onClick={onChat}>{tx(lang, "Saheli se baat", "Chat with Saheli")}</Button>
              </div>
            </div>
            {error && <Notice tone="error">{error}</Notice>}
            {!sites && !error && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1].map((k) => <div key={k} className="skeleton h-56 rounded-2xl" />)}</div>}
            {sites && sites.length === 0 && (
              <Card className="py-12 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-plum-50 text-plum-700"><Icon name="store" className="size-7" /></span>
                <h2 className="mt-4 font-display text-2xl">{tx(lang, "Abhi koi website nahi hai", "No websites yet")}</h2>
                <p className="mx-auto mt-1 max-w-sm text-muted">{tx(lang, "Saheli se 5 minute baat kijiye — aapki pehli website taiyaar ho jaayegi.", "Talk to Saheli for 5 minutes — your first website will be ready.")}</p>
                <Button className="mt-5" icon="arrow" onClick={onNew}>{tx(lang, "Shuru karein", "Get started")}</Button>
              </Card>
            )}
            {sites && sites.length > 0 && (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {sites.map((s) => (
                  <li key={s.slug}>
                    <button onClick={() => open(s.slug)} className="group block w-full overflow-hidden rounded-2xl border border-line bg-white text-left shadow-card transition hover:border-plum-600/40 hover:shadow-lift">
                      {s.thumb ? <img src={s.thumb} alt="" className="aspect-[16/9] w-full object-cover" /> :
                        <span className="grid aspect-[16/9] w-full place-items-center bg-cream font-display text-4xl text-plum-700">{s.name?.[0]}</span>}
                      <span className="flex items-center gap-3 p-4">
                        <span className="min-w-0 flex-1">
                          <b className="block truncate text-[17px]">{s.name}</b>
                          <span className="block truncate text-sm text-muted">{s.slug}.saheliai.com</span>
                          <span className="mt-2 flex flex-wrap gap-1.5">
                            <Pill tone="leaf"><span className="size-1.5 rounded-full bg-leaf" />Live</Pill>
                            <Pill>{s.products} {tx(lang, "products", "products")}</Pill>
                            {s.enquiries > 0 && <Pill tone="saffron">{s.enquiries} {tx(lang, "enquiry", "enquiries")}</Pill>}
                          </span>
                        </span>
                        <Icon name="arrow" className="size-5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-plum-700" />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- one website: sidebar (laptop) / bottom tabs (mobile) and five simple pages ---------- */
type Tab = "home" | "orders" | "questions" | "write" | "grow";
const TABS_ALL: Tab[] = ["home", "orders", "questions", "write", "grow"];
/** #/dashboard/<site>/<page> */
function dashPath(): { slug: string | null; tab: Tab } {
  const [, slug, tab] = location.hash.replace(/^#\/?/, "").split("/");
  return { slug: slug || null, tab: TABS_ALL.includes(tab as Tab) ? (tab as Tab) : "home" };
}
const NAV: { id: Tab; icon: string; hi: string; en: string; hd: string }[] = [
  { id: "home", icon: "store", hi: "Ghar", en: "Home", hd: "घर" },
  { id: "orders", icon: "wallet", hi: "Orders", en: "Orders", hd: "ऑर्डर" },
  { id: "questions", icon: "inbox", hi: "Sawaal", en: "Questions", hd: "सवाल" },
  { id: "write", icon: "edit", hi: "Saheli likhegi", en: "Saheli writes", hd: "सहेली लिखेगी" },
  { id: "grow", icon: "trend", hi: "Aage badhiye", en: "Grow", hd: "आगे बढ़िए" },
];
const navLabel = (n: (typeof NAV)[number], lang: Lang) => tx(lang, n.hi, n.en, n.hd);
const when = (iso: string) => new Date(iso.replace(" ", "T") + (/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? "" : "Z"));
const shortTime = (iso: string) => when(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const waLink = (phone: string, text?: string) => `https://wa.me/${phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
type Bubble = { from: "me" | "saheli"; text: string; ok?: boolean; upgrade?: boolean };

function SiteDetail({ site, lang, onChanged, onBack }: { site: SiteSummary; lang: Lang; onChanged: () => void; onBack: () => void }) {
  const [tab, setTabState] = useState<Tab>(() => dashPath().tab);
  const setTab = (t: Tab) => {
    setTabState(t); history.replaceState(null, "", `#/dashboard/${site.slug}${t === "home" ? "" : `/${t}`}`);
    document.getElementById("dash-top")?.scrollIntoView();
  };
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [orders, setOrders] = useState<{ orders: Order[]; stats: OrderStats } | null>(null);
  const [readiness, setReadiness] = useState<Readiness | null>(null);
  const [err, setErr] = useState<string>();
  const [version, setVersion] = useState(0); // bump to refresh readiness after any change
  const bump = useCallback(() => setVersion((v) => v + 1), []);
  const [growFocus, setGrowFocus] = useState<Step>("name");
  // Saheli reads results aloud; she can always stop it
  const [talking, setTalking] = useState(false);
  const say = useCallback((text: string) => { if (speak(text, lang, () => setTalking(false))) setTalking(true); }, [lang]);
  const hush = useCallback(() => { stopSpeaking(); setTalking(false); }, []);
  useEffect(() => () => stopSpeaking(), []);

  // new orders and questions show up by themselves: every 20 s, and right away when she comes back to this tab
  const loadEnquiries = useCallback(() => api.enquiries(site.slug).then((r) => setEnquiries(r.enquiries)).catch((e) => setErr(e.message)), [site.slug]);
  const loadOrders = useCallback(() => api.orders(site.slug).then(setOrders).catch((e) => setErr(e.message)), [site.slug]);
  useEffect(() => {
    const tick = () => { if (document.visibilityState === "visible") { loadOrders(); loadEnquiries(); } };
    loadOrders(); loadEnquiries();
    const t = setInterval(tick, 20000);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", tick); };
  }, [loadOrders, loadEnquiries]);
  useEffect(() => { api.readiness(site.slug, lang).then(setReadiness).catch(() => {}); }, [site.slug, version, lang]);

  /* --- talk to Saheli to change the website (lives on Home, under the preview) --- */
  const [instruction, setInstruction] = useState("");
  const [editing, setEditing] = useState(false);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [frameKey, setFrameKey] = useState(0);
  const editRef = useRef<HTMLInputElement>(null);
  const focusEdit = (text = "") => {
    setTab("home"); if (text) setInstruction(text);
    setTimeout(() => { editRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); editRef.current?.focus(); }, 120);
  };
  const doEdit = useCallback(async (text: string, spoken = false) => {
    const t = text.trim();
    if (!t) return;
    setEditing(true); setBubbles((b) => [...b, { from: "me", text: t }]); setInstruction("");
    try {
      const r = await api.edit(site.slug, t, lang, spoken);
      const upgrade = r.upgrade === "airo" || (!r.ok && /airo/i.test(r.summary)); // she was pointed to Airo, even if the flag was missed
      setBubbles((b) => [...b, { from: "saheli", text: r.summary, ok: r.ok, upgrade }]);
      if (upgrade) setGrowFocus("design");
      if (r.ok) { setFrameKey((k) => k + 1); onChanged(); bump(); }
      if (r.ok || upgrade) say(r.summary);
    } catch (e) { setBubbles((b) => [...b, { from: "saheli", text: (e as Error).message, ok: false }]); }
    finally { setEditing(false); }
  }, [site.slug, onChanged, bump, lang, say]);
  const voice = useVoiceInput(lang, useCallback((t: string) => doEdit(t, true), [doEdit]));
  const talk = () => { if (voice.listening) return voice.stop(); hush(); focusEdit(); voice.start(); };

  /* --- her own product photos: pick -> Saheli reads them -> she checks names and prices -> on the site --- */
  const [photoItems, setPhotoItems] = useState<CatalogItem[] | null>(null);
  const [photoBusy, setPhotoBusy] = useState<false | "reading" | "saving">(false);
  const [photoMsg, setPhotoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  async function onPhotos(files: FileList | null) {
    if (!files?.length) return;
    setTab("home"); setPhotoBusy("reading"); setPhotoMsg(null); setPhotoItems(null);
    try {
      const images = await Promise.all(Array.from(files).slice(0, 8).map((f) => compressImage(f)));
      const up = await api.uploadPhotos(images);
      const res = await api.analyze(up.photo_ids, [site.archetype, site.name].join(", "));
      const n = res.blocked ?? 0;
      if (n) setPhotoMsg({ ok: false, text: tx(lang, `${n} photo Saheli par nahi lag sakti thi, isliye hata di gayi. Hum sirf sabke liye theek aur kanooni cheezein dikhate hain.`, `${n} photo(s) can't go on Saheli, so they were removed. We only show things that are safe and legal for everyone.`, `${n} फ़ोटो सहेली पर नहीं लग सकती थी, इसलिए हटा दी गई। हम सिर्फ़ सबके लिए ठीक और क़ानूनी चीज़ें दिखाते हैं।`) });
      if (!res.items.length && n) return;
      if (!res.items.length) throw new Error(tx(lang, "Photos mein koi product nahi dikha. Product ko roshni mein, paas se kheenchiye.", "No product found in the photos. Take them closer, in good light.", "फ़ोटो में कोई सामान नहीं दिखा। सामान को रोशनी में, पास से खींचिए।"));
      setPhotoItems(res.items);
    } catch (e) { setPhotoMsg({ ok: false, text: (e as Error).message }); }
    finally { setPhotoBusy(false); if (fileRef.current) fileRef.current.value = ""; }
  }
  async function savePhotos(rows: { name: string; price_inr?: number; unit?: string; photo_id: string; description?: string }[]) {
    setPhotoBusy("saving");
    try {
      const r = await api.addPhotos(site.slug, rows, lang);
      setPhotoItems(null); setPhotoMsg({ ok: r.ok, text: r.summary });
      if (r.ok) { setFrameKey((k) => k + 1); onChanged(); bump(); }
    } catch (e) { setPhotoMsg({ ok: false, text: (e as Error).message }); }
    finally { setPhotoBusy(false); }
  }

  /** A readiness step was tapped: take her straight to the place where she can do it. */
  function onStep(action: string | null, tip: string | null) {
    if (action === "photos") fileRef.current?.click();
    else if (action === "assist") setTab("write");
    else if (action === "share") window.open(`https://wa.me/?text=${encodeURIComponent(`${site.name}: ${site.url}`)}`, "_blank", "noopener");
    else if (action === "edit") focusEdit([...(tip ?? "").matchAll(/'([^']+)'/g)].map((m) => m[1]).pop() ?? "");
  }
  const askGrow = (_: Step, title: string) => focusEdit(tx(lang, `${title} — iske baare mein bataiye`, `${title} — tell me about this`, `${title} — इसके बारे में बताइए`));

  const fresh = orders?.orders.filter((o) => o.status === "new").length ?? 0;
  const badge: Partial<Record<Tab, number>> = { orders: fresh, questions: enquiries?.length ?? 0 };

  return (
    <div className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-6">
      <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(ev) => onPhotos(ev.target.files)} />

      {/* laptop: sidebar */}
      <aside className="hidden lg:block">
        <div className="sticky top-4 space-y-4">
          <button onClick={onBack} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-plum-700">
            <Icon name="back" className="size-4" />{tx(lang, "Meri websites", "My websites", "मेरी websites")}</button>
          <ShopName site={site} />
          <nav className="space-y-1" aria-label={tx(lang, "Dashboard ke hisse", "Dashboard sections", "Dashboard के हिस्से")}>
            {NAV.map((n) => (
              <button key={n.id} onClick={() => setTab(n.id)} aria-current={tab === n.id ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] font-semibold transition ${tab === n.id ? "bg-plum-700 text-ivory shadow-card" : "text-ink/80 hover:bg-plum-50 hover:text-plum-700"}`}>
                <Icon name={n.icon} className="size-[18px]" /><span className="flex-1">{navLabel(n, lang)}</span>
                {!!badge[n.id] && <span className={`min-w-6 rounded-full px-1.5 text-center text-xs ${tab === n.id ? "bg-ivory/20" : "bg-saffron-50 text-[#9A6420]"}`}>{badge[n.id]}</span>}
              </button>
            ))}
          </nav>
          <button onClick={talk} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-3 text-left shadow-card hover:border-plum-600/40">
            <span className={`grid size-10 place-items-center rounded-full text-white ${voice.listening ? "bg-rose" : "bg-plum-700"}`}><Icon name="mic" className="size-5" /></span>
            <span className="text-sm"><b className="block">{tx(lang, "Madad chahiye?", "Need help?", "मदद चाहिए?")}</b><span className="text-muted">{tx(lang, "Bolkar bataiye", "Just say it", "बोलकर बताइए")}</span></span>
          </button>
        </div>
      </aside>

      <main className="min-w-0">
        {/* mobile: small header */}
        <div className="mb-4 flex items-center gap-2 lg:hidden">
          <button onClick={onBack} className="rounded-xl p-2 text-muted hover:bg-plum-50" aria-label={tx(lang, "Meri websites", "My websites", "मेरी websites")}><Icon name="back" className="size-5" /></button>
          <ShopName site={site} />
        </div>
        {err && <div className="mb-3"><Notice tone="error">{err}</Notice></div>}

        {tab === "home" && (
          <div className="space-y-4">
            <TodayHero lang={lang} r={readiness} onStep={onStep} onSay={say} onGrow={() => setTab("grow")} />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Tile icon="wallet" value={orders ? fresh : "–"} label={tx(lang, "Naye order", "New orders", "नए ऑर्डर")} onClick={() => setTab("orders")} />
              <Tile icon="trend" value={orders ? rupees(orders.stats.paid_total) : "–"} label={tx(lang, "Paise mile", "Money received", "पैसे मिले")} onClick={() => setTab("orders")} />
              <Tile icon="inbox" value={enquiries?.length ?? "–"} label={tx(lang, "Sawaal", "Questions", "सवाल")} onClick={() => setTab("questions")} />
              <Tile icon="store" value={site.products} label={tx(lang, "Saamaan website par", "Products on site", "सामान website पर")} onClick={() => fileRef.current?.click()} />
            </div>
            <button onClick={() => setTab("write")} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-3.5 text-left shadow-card lg:hidden">
              <span className="grid size-9 place-items-center rounded-xl bg-saffron-50 text-[#9A6420]"><Icon name="edit" className="size-[18px]" /></span>
              <span className="flex-1 text-sm"><b className="block">{navLabel(NAV[3], lang)}</b><span className="text-muted">{tx(lang, "Post, offer, customer ko jawab", "Posts, offers, replies to customers", "Post, offer, customer को जवाब")}</span></span>
              <Icon name="arrow" className="size-4 text-muted" />
            </button>
            <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,.75fr)]">
              <div className="space-y-4">
                <Card className="overflow-hidden !p-0">
                  <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
                    <span className="flex gap-1">{["#E8B4B8", "#E9D3A3", "#B9D7C4"].map((c) => <span key={c} className="size-2.5 rounded-full" style={{ background: c }} />)}</span>
                    <span className="mx-2 flex-1 truncate rounded-lg bg-cream px-3 py-1 text-center font-mono text-xs text-muted">{site.slug}.saheliai.com</span>
                    <a href={site.url} target="_blank" rel="noopener" className="rounded-lg p-1.5 text-muted hover:bg-plum-50 hover:text-plum-700" aria-label={tx(lang, "Website kholiye", "Open website", "Website खोलिए")}><Icon name="external" className="size-4" /></a>
                  </div>
                  <ScaledFrame key={frameKey} src={site.url} title={`${site.name} preview`} height={320} interactive />
                  {/* chat with Saheli to change the website, right under what she sees */}
                  <div className="border-t border-line bg-ivory/60 p-4">
                    <p className="flex items-center gap-2 font-semibold"><Icon name="chat" className="size-[18px] text-plum-700" />{tx(lang, "Saheli se baat karke website badliye", "Talk to Saheli to change your website", "सहेली से बात करके website बदलिए")}</p>
                    {bubbles.length > 0 && (
                      <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto">
                        {bubbles.map((b, i) => (
                          <li key={i} className={`flex ${b.from === "me" ? "justify-end" : ""}`}>
                            <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${b.from === "me" ? "rounded-br-md bg-plum-700 text-ivory" : "rounded-bl-md border border-line bg-white"}`}>
                              {b.from === "saheli" && b.ok && <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-leaf-50 px-2 py-0.5 text-[11px] font-bold text-leaf"><Icon name="check" className="size-3" />{tx(lang, "Badal gaya", "Done", "बदल गया")}</span>}
                              <p className="whitespace-pre-line">{b.text}</p>
                              {b.upgrade && <AiroGuide lang={lang} site={site} onOpen={hush} />}
                            </div>
                          </li>
                        ))}
                        {editing && <li><div className="skeleton h-9 w-40 rounded-2xl" /></li>}
                      </ul>
                    )}
                    {bubbles.length === 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {[
                          { icon: "wallet", l: tx(lang, "Daam", "Price", "दाम"), t: tx(lang, "Aam ke achaar ka daam 280 kar do", "Set the mango pickle price to 280", "आम के अचार का दाम 280 कर दो") },
                          { icon: "camera", l: tx(lang, "Photo", "Photo", "फ़ोटो"), t: "" },
                          { icon: "sparkle", l: tx(lang, "Rang", "Colours", "रंग"), t: tx(lang, "Website ka rang thoda halka gulabi kar do", "Make the website colour a soft pink", "Website का रंग थोड़ा हल्का गुलाबी कर दो") },
                          { icon: "plus", l: tx(lang, "Naya saamaan", "New product", "नया सामान"), t: tx(lang, "Naya saamaan jodo: lahsun ka achaar ₹240", "Add a product: garlic pickle ₹240", "नया सामान जोड़ो: लहसुन का अचार ₹240") },
                        ].map((c) => (
                          <button key={c.l} onClick={() => (c.t ? focusEdit(c.t) : fileRef.current?.click())}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-sm font-medium hover:border-plum-600 hover:text-plum-700"><Icon name={c.icon} className="size-4" />{c.l}</button>
                        ))}
                      </div>
                    )}
                    <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); doEdit(instruction); }}>
                      <input ref={editRef} value={voice.listening ? voice.interim : instruction} onChange={(e) => setInstruction(e.target.value)}
                        placeholder={voice.listening ? tx(lang, "Sun rahi hoon…", "Listening…", "सुन रही हूँ…") : tx(lang, "Kya badalna hai?", "What should change?", "क्या बदलना है?")}
                        className="min-h-11 min-w-0 flex-1 rounded-xl border border-line bg-white px-3 text-[15px] focus:border-plum-600 focus:outline-none focus:ring-4 focus:ring-plum-100" />
                      <button type="button" onClick={voice.listening ? voice.stop : () => { hush(); voice.start(); }} aria-label={tx(lang, "Bolkar bataiye", "Speak", "बोलकर बताइए")}
                        className={`grid size-11 shrink-0 place-items-center rounded-xl text-white ${voice.listening ? "bg-rose" : "bg-plum-700"}`}><Icon name="mic" /></button>
                      <Button type="submit" icon="send" loading={editing} disabled={!instruction.trim()} aria-label={tx(lang, "Bhejiye", "Send", "भेजिए")} className="!px-3" />
                    </form>
                    {voice.error && <div className="mt-2"><Notice tone="warn">{voice.error}</Notice></div>}
                  </div>
                </Card>
                {(photoBusy || photoMsg || photoItems) && (
                  <Card>
                    <p className="flex items-center gap-2 font-semibold"><Icon name="camera" className="size-[18px] text-plum-700" />{tx(lang, "Aapki photos", "Your photos", "आपकी फ़ोटो")}</p>
                    {photoBusy === "reading" && <p className="mt-2 text-sm text-muted">{tx(lang, "Aapke products dekh rahi hoon…", "Looking at your photos…", "आपका सामान देख रही हूँ…")}</p>}
                    {photoMsg && <div className="mt-2"><Notice tone={photoMsg.ok ? "info" : "warn"}>{photoMsg.text}</Notice></div>}
                    {photoItems && <div className="mt-3"><CatalogReview items={photoItems} lang={lang} busy={photoBusy === "saving"} onDone={savePhotos} business={site.name} action={tx(lang, "Website par lagao", "Put on my website", "Website पर लगाइए")} /></div>}
                  </Card>
                )}
              </div>
              <Activity lang={lang} orders={orders?.orders ?? null} enquiries={enquiries} onOpen={setTab} />
            </div>
          </div>
        )}

        {tab === "orders" && <OrdersPage slug={site.slug} lang={lang} data={orders} reload={loadOrders} onChanged={bump} />}
        {tab === "questions" && <QuestionsPage slug={site.slug} lang={lang} enquiries={enquiries} say={say} />}
        {tab === "write" && <AssistantCard slug={site.slug} lang={lang} onDone={bump} say={say} />}
        {tab === "grow" && (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-2">
            <div className="space-y-4">
              <ReadinessCard slug={site.slug} lang={lang} r={readiness} onChanged={bump} onStep={onStep} />
              <AgentCard site={site} lang={lang} />
            </div>
            <GrowthLadder lang={lang} slug={site.slug} focus={growFocus} onAsk={askGrow} />
          </div>
        )}
      </main>

      {/* mobile: bottom tabs with the mic in the middle */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 items-end">
          {[NAV[0], NAV[1], null, NAV[2], NAV[4]].map((n, i) => n ? (
            <button key={n.id} onClick={() => setTab(n.id)} aria-current={tab === n.id ? "page" : undefined}
              className={`relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${tab === n.id ? "text-plum-700" : "text-muted"}`}>
              <Icon name={n.icon} className="size-5" />{navLabel(n, lang)}
              {!!badge[n.id] && <span className="absolute right-3 top-1 min-w-4 rounded-full bg-saffron px-1 text-[10px] text-ink">{badge[n.id]}</span>}
            </button>
          ) : (
            <button key={i} onClick={talk} aria-label={tx(lang, "Bolkar bataiye", "Speak", "बोलकर बताइए")}
              className={`mx-auto -mt-5 mb-1 grid size-14 place-items-center rounded-full text-white shadow-lift ${voice.listening ? "bg-rose" : "bg-plum-700"}`}><Icon name="mic" className="size-6" /></button>
          ))}
        </div>
      </nav>

      {talking && (
        <div className="animate-rise fixed inset-x-0 bottom-24 z-40 mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center gap-3 rounded-full border border-plum-100 bg-white py-2 pl-4 pr-2 shadow-lift lg:bottom-4" role="status">
          <span className="flex h-4 items-center gap-0.5" aria-hidden="true">{[0, 1, 2, 3].map((k) => <span key={k} className="h-full w-1 origin-center animate-bar rounded-full bg-plum-600/70" style={{ animationDelay: `${k * 0.12}s` }} />)}</span>
          <span className="text-sm font-medium text-plum-700">{tx(lang, "Saheli bol rahi hai…", "Saheli is speaking…", "सहेली बोल रही है…")}</span>
          <button onClick={hush} className="flex items-center gap-1.5 rounded-full bg-plum-700 px-3.5 py-1.5 text-sm font-semibold text-ivory">
            <span className="size-2.5 rounded-[2px] bg-ivory" />{tx(lang, "Roko", "Stop", "रोकिए")}</button>
        </div>
      )}
    </div>
  );
}

function ShopName({ site }: { site: SiteSummary }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      {site.thumb ? <img src={site.thumb} alt="" className="size-11 shrink-0 rounded-xl object-cover" /> : <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-cream font-display text-lg text-plum-700">{site.name?.[0]}</span>}
      <div className="min-w-0">
        <p className="truncate font-display text-lg leading-tight">{site.name}</p>
        <a href={site.url} target="_blank" rel="noopener" className="flex items-center gap-1.5 truncate text-xs text-leaf hover:underline"><span className="size-1.5 rounded-full bg-leaf" />Live · {site.slug}.saheliai.com</a>
      </div>
    </div>
  );
}

function Tile({ icon, value, label, onClick }: { icon: string; value: string | number; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="animate-rise rounded-2xl border border-line bg-white p-3.5 text-left shadow-card transition hover:border-plum-600/40 sm:p-4">
      <span className="grid size-9 place-items-center rounded-xl bg-plum-50 text-plum-700"><Icon name={icon} className="size-[18px]" /></span>
      <p className="mt-2 font-display text-2xl leading-none">{value}</p>
      <p className="mt-1 text-[13px] text-muted">{label}</p>
    </button>
  );
}

/** "Today's task": the one most useful next step, in plain words. */
function TodayHero({ lang, r, onStep, onSay, onGrow }: { lang: Lang; r: Readiness | null; onStep: (a: string | null, tip: string | null) => void; onSay: (t: string) => void; onGrow: () => void }) {
  if (!r) return <div className="skeleton h-36 rounded-2xl" />;
  const n = r.next_steps[0];
  const done = r.sections.flatMap((s) => s.items).filter((i) => i.done).length;
  const total = r.sections.flatMap((s) => s.items).length;
  const text = n ? `${n.label}. ${n.tip ?? ""}` : tx(lang, "Sab taiyaar hai! Ab link WhatsApp par bhejiye.", "All set! Now share your link on WhatsApp.", "सब तैयार है! अब link WhatsApp पर भेजिए।");
  return (
    <div className="animate-rise rounded-2xl bg-plum-700 p-5 text-ivory shadow-lift sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11.5px] font-bold uppercase tracking-[.14em] text-ivory/70">{tx(lang, "Aaj ka kaam", "Today's task", "आज का काम")}</p>
        <button onClick={() => onSay(text)} className="grid size-9 place-items-center rounded-full bg-ivory/15 hover:bg-ivory/25" aria-label={tx(lang, "Suniye", "Listen", "सुनिए")}><Icon name="speaker" className="size-[18px]" /></button>
      </div>
      <p className="mt-1 font-display text-xl leading-snug sm:text-2xl">{n ? n.label : tx(lang, "Sab taiyaar hai!", "All set!", "सब तैयार है!")}</p>
      {n?.tip && <p className="mt-1 text-sm text-ivory/80">{n.tip}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {n?.action
          ? <button onClick={() => onStep(n.action, n.tip)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-ivory px-4 text-[15px] font-semibold text-plum-700">{tx(lang, "Abhi kariye", "Do it now", "अभी कीजिए")}<Icon name="arrow" className="size-4" /></button>
          : <button onClick={onGrow} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-ivory px-4 text-[15px] font-semibold text-plum-700">{tx(lang, "Aage badhiye", "Grow further", "आगे बढ़िए")}<Icon name="arrow" className="size-4" /></button>}
        <span className="flex items-center gap-1" aria-label={`${done}/${total}`}>
          {Array.from({ length: Math.min(total, 12) }, (_, i) => <span key={i} className={`size-2 rounded-full ${i < Math.round((done / Math.max(total, 1)) * Math.min(total, 12)) ? "bg-saffron" : "bg-ivory/25"}`} />)}
        </span>
        <span className="text-xs text-ivory/70">{done}/{total} {tx(lang, "kaam poore", "done", "काम पूरे")}</span>
      </div>
    </div>
  );
}

/** "What happened": latest orders and questions together, newest first. */
function Activity({ lang, orders, enquiries, onOpen }: { lang: Lang; orders: Order[] | null; enquiries: Enquiry[] | null; onOpen: (t: Tab) => void }) {
  const rows = [
    ...(orders ?? []).map((o) => ({ at: when(o.created_at).getTime(), tab: "orders" as Tab, icon: "wallet", title: `${o.customer_name} · ${rupees(o.total)}`, sub: tx(lang, "Naya order", "New order", "नया ऑर्डर") + ` ${o.code}`, hot: o.status === "new" })),
    ...(enquiries ?? []).map((q) => ({ at: when(q.received_at).getTime(), tab: "questions" as Tab, icon: "inbox", title: q.name, sub: q.message, hot: false })),
  ].sort((a, b) => b.at - a.at).slice(0, 6);
  return (
    <Card>
      <p className="font-semibold">{tx(lang, "Kya hua", "What happened", "क्या हुआ")}</p>
      <ul className="mt-2 divide-y divide-line">
        {(!orders || !enquiries) && [0, 1, 2].map((k) => <li key={k} className="skeleton my-2 h-12 rounded-xl" />)}
        {orders && enquiries && rows.length === 0 && <li className="py-6 text-center text-sm text-muted">{tx(lang, "Abhi kuch nahi. Website ka link WhatsApp status par lagaiye!", "Nothing yet. Put your website link on your WhatsApp status!", "अभी कुछ नहीं। Website का link WhatsApp status पर लगाइए!")}</li>}
        {rows.map((a, i) => (
          <li key={i}>
            <button onClick={() => onOpen(a.tab)} className="flex w-full items-center gap-3 py-2.5 text-left">
              <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${a.hot ? "bg-saffron-50 text-[#9A6420]" : "bg-cream text-plum-700"}`}><Icon name={a.icon} className="size-4" /></span>
              <span className="min-w-0 flex-1"><b className="block truncate text-sm">{a.title}</b><span className="block truncate text-xs text-muted">{a.sub}</span></span>
              <span className="shrink-0 text-[11px] text-muted">{new Date(a.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ---------- questions from customers ---------- */
function QuestionsPage({ slug, lang, enquiries, say }: { slug: string; lang: Lang; enquiries: Enquiry[] | null; say: (t: string) => void }) {
  const [summary, setSummary] = useState<{ text: string; speech: string; next_action: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string>();
  async function listen() {
    setLoading(true); setErr(undefined);
    try { const s = await api.summary(slug, lang); setSummary(s); say(s.speech || s.text); }
    catch (e) { setErr((e as Error).message); }
    finally { setLoading(false); }
  }
  return (
    <div className="space-y-4">
      <PageTitle>{tx(lang, "Customers ke sawaal", "Questions from customers", "Customers के सवाल")}</PageTitle>
      <button onClick={listen} disabled={loading || !enquiries?.length} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-4 text-left shadow-card hover:border-plum-600/40 disabled:opacity-60">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-plum-700 text-ivory">{loading ? <span className="size-4 animate-spin rounded-full border-2 border-ivory border-r-transparent" /> : <Icon name="speaker" />}</span>
        <span><b className="block">{tx(lang, "Saheli se saare sawaal suniye", "Hear all questions from Saheli", "सहेली से सारे सवाल सुनिए")}</b><span className="text-sm text-muted">{tx(lang, "Chhota sa saar, aur aage kya karna hai", "A short summary, and what to do next", "छोटा सा सार, और आगे क्या करना है")}</span></span>
      </button>
      {summary && <div className="rounded-2xl bg-saffron-50 p-4 text-sm"><p>{summary.text}</p>{summary.next_action && <p className="mt-1 font-semibold">→ {summary.next_action}</p>}</div>}
      {err && <Notice tone="error">{err}</Notice>}
      <Card className="!p-0">
        <ul className="divide-y divide-line">
          {enquiries === null && [0, 1].map((k) => <li key={k} className="skeleton m-3 h-14 rounded-xl" />)}
          {enquiries?.length === 0 && <li className="p-8 text-center text-sm text-muted">{tx(lang, "Abhi koi sawaal nahi. Website ka link WhatsApp status par lagaiye!", "No questions yet. Put your website link on your WhatsApp status!", "अभी कोई सवाल नहीं। Website का link WhatsApp status पर लगाइए!")}</li>}
          {enquiries?.map((q, i) => (
            <li key={i} className="flex flex-wrap items-start gap-3 p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cream font-semibold text-plum-700">{q.name?.[0]}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><b className="text-sm">{q.name}</b>{q.channel === "agent" && <Pill tone="plum"><Icon name="bot" className="size-3" />AI</Pill>}<span className="text-xs text-muted">{shortTime(q.received_at)}</span></div>
                {q.interest && <p className="text-xs font-medium text-plum-700">{q.interest}</p>}
                <p className="text-sm text-ink/85">{q.message}</p>
              </div>
              <a href={waLink(q.phone, tx(lang, `Namaste ${q.name} ji! `, `Hello ${q.name}! `, `नमस्ते ${q.name} जी! `))} target="_blank" rel="noopener"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#1E9E57] px-3 text-sm font-semibold text-white"><Icon name="whatsapp" className="size-4" />{tx(lang, "Jawab dijiye", "Reply", "जवाब दीजिए")}</a>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

const PageTitle = ({ children }: { children: ReactNode }) => <h1 className="font-display text-2xl sm:text-3xl">{children}</h1>;

function AgentCard({ site, lang }: { site: SiteSummary; lang: Lang }) {
  const [copied, setCopied] = useState(false);
  return (
    <Card>
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-leaf-50 text-leaf"><Icon name="bot" /></span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{tx(lang, "AI se bhi orders", "Orders from AI assistants too", "AI से भी ऑर्डर")} <Pill tone="leaf">{tx(lang, "Chalu hai", "On", "चालू है")}</Pill></p>
          <p className="text-sm text-muted">{tx(lang, "Customers ke AI assistant bhi aapka saamaan dekh kar order bhej sakte hain.", "Customers' AI assistants can see your products and send orders.", "Customers के AI assistant भी आपका सामान देखकर ऑर्डर भेज सकते हैं।")}</p>
        </div>
      </div>
      <details className="mt-2 text-xs">
        <summary className="cursor-pointer font-semibold text-muted hover:text-plum-700">{tx(lang, "Technical jaankari", "Technical details", "तकनीकी जानकारी")}</summary>
        <div className="mt-2 flex items-center gap-2 rounded-xl bg-cream px-3 py-2">
          <code className="flex-1 truncate">{site.mcp_url}</code>
          <button onClick={() => navigator.clipboard?.writeText(site.mcp_url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })} className="text-plum-700" aria-label="Copy"><Icon name={copied ? "check" : "copy"} className="size-4" /></button>
        </div>
      </details>
    </Card>
  );
}

/* ---------- website checklist: computed on the server from completed work only ---------- */
function ReadinessCard({ slug, lang, r, onChanged, onStep }: { slug: string; lang: Lang; r: Readiness | null; onChanged: () => void; onStep: (action: string | null, tip: string | null) => void }) {
  const [err, setErr] = useState<string>();
  const [verifying, setVerifying] = useState(false);
  async function verify() {
    setVerifying(true); setErr(undefined);
    try { const v = await api.verify(slug); if (!v.ok) setErr(`${tx(lang, "Website ne jawab nahi diya", "The website didn't respond", "Website ने जवाब नहीं दिया")} (${v.status ?? v.error ?? "—"})`); onChanged(); }
    catch (e) { setErr((e as Error).message); }
    finally { setVerifying(false); }
  }
  const ACT: Record<string, [string, string, string]> = { verify: ["Check kariye", "Check", "जाँचिए"], assist: ["Banaiye", "Create", "बनाइए"], photos: ["Photos jodiye", "Add photos", "फ़ोटो जोड़िए"], edit: ["Abhi kariye", "Do it", "अभी कीजिए"], share: ["Bhejiye", "Share", "भेजिए"] };
  const act = (a: string | null, tip: string | null) => (a === "verify" ? verify() : onStep(a, tip));
  if (!r) return <Card><div className="flex items-center gap-4"><div className="skeleton size-20 rounded-full" /><div className="skeleton h-16 flex-1 rounded-xl" /></div></Card>;
  const items = r.sections.flatMap((s) => s.items);
  return (
    <Card>
      <div className="flex items-center gap-4">
        <ScoreRing value={r.score} size={76} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{tx(lang, "Website ki taiyaari", "Website checklist", "Website की तैयारी")}</p>
          {r.message && <p className="text-sm text-muted">{r.message}</p>}
          <button onClick={verify} disabled={verifying} className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-plum-700 hover:underline disabled:opacity-60">
            <Icon name="refresh" className={`size-3.5 ${verifying ? "animate-spin" : ""}`} />{verifying ? tx(lang, "Dekh rahi hoon…", "Checking…", "देख रही हूँ…") : tx(lang, "Website chal rahi hai? Dekhiye", "Is the website working? Check", "Website चल रही है? देखिए")}</button>
        </div>
      </div>
      {err && <div className="mt-3"><Notice tone="warn">{err}</Notice></div>}
      <ul className="mt-4 space-y-1.5">
        {items.filter((i) => !i.done).map((n) => (
          <li key={n.label} className="flex items-center gap-3 rounded-xl bg-cream/70 px-3 py-2.5">
            <span className="size-4 shrink-0 rounded-full border-2 border-muted/40" />
            <span className="min-w-0 flex-1 text-sm"><b className="block font-semibold">{n.label}</b>{n.tip && <span className="text-xs text-muted">{n.tip}</span>}</span>
            {n.action && ACT[n.action] && <button onClick={() => act(n.action, n.tip)} className="shrink-0 whitespace-nowrap rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-plum-700 shadow-card hover:bg-plum-50">{tx(lang, ...ACT[n.action])}</button>}
          </li>
        ))}
        {items.filter((i) => i.done).map((n) => (
          <li key={n.label} className="flex items-center gap-3 px-3 py-1.5 text-sm text-muted">
            <span className="grid size-4 shrink-0 place-items-center rounded-full bg-leaf text-white"><Icon name="check" className="size-3" /></span>{n.label}
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ---------- Saheli writes: posts, offers, customer messages ---------- */
const TASKS: { id: AssistTask; icon: string; hi: string; en: string; hd: string }[] = [
  { id: "instagram", icon: "sparkle", hi: "Instagram post", en: "Instagram posts", hd: "Instagram post" },
  { id: "whatsapp", icon: "whatsapp", hi: "WhatsApp sandesh", en: "WhatsApp message", hd: "WhatsApp संदेश" },
  { id: "festival", icon: "leaf", hi: "Tyohaar offer", en: "Festival offer", hd: "त्योहार offer" },
  { id: "order_confirmation", icon: "inbox", hi: "Customer ko jawab", en: "Replies to customers", hd: "Customer को जवाब" },
  { id: "improve", icon: "trend", hi: "Website behtar kaise ho", en: "Improve my website", hd: "Website बेहतर कैसे हो" },
];

function AssistantCard({ slug, lang, onDone, say }: { slug: string; lang: Lang; onDone: () => void; say: (t: string) => void }) {
  const [out, setOut] = useState<{ task: string; output: AssistOutput } | null>(null);
  const [history, setHistory] = useState<{ task: string; output: AssistOutput; created_at: string }[]>([]);
  const [busy, setBusy] = useState<AssistTask | null>(null);
  const [custom, setCustom] = useState("");
  const [err, setErr] = useState<string>();
  const [copied, setCopied] = useState<number | null>(null);
  useEffect(() => { api.marketing(slug).then((r) => setHistory(r.items)).catch(() => {}); }, [slug]);
  const voice = useVoiceInput(lang, useCallback((t: string) => setCustom(t), []));

  async function run(task: AssistTask, request = "") {
    setBusy(task); setErr(undefined);
    try {
      const o = await api.assist(slug, task, request, lang);
      setOut({ task, output: o });
      setHistory((h) => [{ task, output: o, created_at: new Date().toISOString() }, ...h]);
      if (task === "custom") setCustom("");
      onDone();
    } catch (e) { setErr((e as Error).message); }
    finally { setBusy(null); }
  }
  const copy = (i: number, text: string) => navigator.clipboard?.writeText(text).then(() => { setCopied(i); setTimeout(() => setCopied(null), 1500); });

  return (
    <div className="space-y-4">
      <PageTitle>{tx(lang, "Saheli aapke liye likhegi", "Saheli writes for you", "सहेली आपके लिए लिखेगी")}</PageTitle>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {TASKS.map((t) => (
          <button key={t.id} onClick={() => run(t.id)} disabled={!!busy}
            className="flex flex-col items-start gap-2 rounded-2xl border border-line bg-white p-4 text-left shadow-card transition hover:border-plum-600/40 disabled:opacity-60">
            <span className="grid size-9 place-items-center rounded-xl bg-plum-50 text-plum-700">{busy === t.id ? <span className="size-4 animate-spin rounded-full border-2 border-plum-600 border-t-transparent" /> : <Icon name={t.icon} className="size-[18px]" />}</span>
            <b className="text-sm leading-snug">{tx(lang, t.hi, t.en, t.hd)}</b>
          </button>
        ))}
      </div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (custom.trim()) run("custom", custom); }}>
        <input value={voice.listening ? voice.interim : custom} onChange={(e) => setCustom(e.target.value)} maxLength={600}
          placeholder={tx(lang, "Ya kuch aur maangiye — jaise “Diwali ka sandesh”", "Or ask for something else — e.g. “Diwali message”", "या कुछ और माँगिए — जैसे “दिवाली का संदेश”")}
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-line bg-white px-3 text-[15px] focus:border-plum-600 focus:outline-none focus:ring-4 focus:ring-plum-100" />
        <button type="button" onClick={voice.listening ? voice.stop : voice.start} aria-label={tx(lang, "Bolkar bataiye", "Speak", "बोलकर बताइए")}
          className={`grid size-11 shrink-0 place-items-center rounded-xl text-white ${voice.listening ? "bg-rose" : "bg-plum-700"}`}><Icon name="mic" /></button>
        <Button type="submit" loading={busy === "custom"} disabled={!custom.trim() || !!busy}>{tx(lang, "Likhiye", "Write", "लिखिए")}</Button>
      </form>
      {err && <Notice tone="error">{err}</Notice>}
      {busy && <div className="space-y-2"><div className="skeleton h-16 rounded-xl" /><div className="skeleton h-16 rounded-xl" /></div>}
      {out && !busy && (
        <Card>
          <h2 className="font-display text-xl">{out.output.title}</h2>
          <ul className="mt-3 space-y-2">
            {out.output.items.map((it, i) => (
              <li key={i} className="rounded-xl border border-line bg-ivory p-3">
                <b className="text-sm">{it.heading}</b>
                <p className="mt-1 whitespace-pre-line text-sm text-ink/85">{it.text}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button onClick={() => copy(i, it.text)} className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-plum-700 shadow-card"><Icon name={copied === i ? "check" : "copy"} className="size-3.5" />{copied === i ? tx(lang, "Copy ho gaya", "Copied", "Copy हो गया") : "Copy"}</button>
                  <a href={`https://wa.me/?text=${encodeURIComponent(it.text)}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#1E9E57] shadow-card"><Icon name="whatsapp" className="size-3.5" />WhatsApp</a>
                  <button onClick={() => say(it.text)} className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-plum-700 shadow-card"><Icon name="speaker" className="size-3.5" />{tx(lang, "Suniye", "Listen", "सुनिए")}</button>
                </div>
              </li>
            ))}
          </ul>
          {out.output.tip && <p className="mt-2 text-xs text-muted">{out.output.tip}</p>}
        </Card>
      )}
      {history.length > (out ? 1 : 0) && (
        <details className="text-sm">
          <summary className="cursor-pointer text-xs font-semibold text-muted hover:text-plum-700">{tx(lang, "Pehle likha hua", "Written earlier", "पहले लिखा हुआ")} ({history.length - (out ? 1 : 0)})</summary>
          <ul className="mt-2 space-y-1">
            {history.slice(out ? 1 : 0, 10).map((h, i) => (
              <li key={i}><button onClick={() => setOut({ task: h.task, output: h.output })} className="w-full truncate rounded-lg px-2 py-1.5 text-left hover:bg-plum-50">{h.output.title}
                <span className="ml-2 text-xs text-muted">{new Date(h.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span></button></li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

/* ---------- customer orders: tabs, search, grouped by day; works for 100+ ---------- */
const rupees = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
const STATUS_LABEL: Record<Lang, Record<Order["status"], string>> = {
  hd: { new: "नया", confirmed: "पक्का", delivered: "पहुँच गया", cancelled: "रद्द" },
  hi: { new: "Naya", confirmed: "Pakka", delivered: "Pahunch gaya", cancelled: "Cancel" },
  en: { new: "New", confirmed: "Confirmed", delivered: "Delivered", cancelled: "Cancelled" },
};
type Filter = "all" | "new" | "confirmed" | "delivered";
const PAGE = 20;

function OrdersPage({ slug, lang, data, reload, onChanged }: { slug: string; lang: Lang; data: { orders: Order[]; stats: OrderStats } | null; reload: () => void; onChanged: () => void }) {
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [confirmPay, setConfirmPay] = useState<number | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [local, setLocal] = useState<Record<number, Order>>({});
  const all = (data?.orders ?? []).map((o) => local[o.id] ?? o);

  async function patch(o: Order, p: Partial<Pick<Order, "status" | "payment_status">>) {
    setBusy(o.id);
    try { const u = await api.updateOrder(slug, o.id, p); setLocal((l) => ({ ...l, [o.id]: u })); reload(); onChanged(); }
    catch (e) { setErr((e as Error).message); }
    finally { setBusy(null); }
  }
  const waConfirm = (o: Order) => waLink(o.customer_phone, tx(lang,
    `Namaste ${o.customer_name} ji! Aapka order ${o.code} (${rupees(o.total)}) pakka ho gaya hai. Dhanyavaad!`,
    `Hello ${o.customer_name}! Your order ${o.code} (${rupees(o.total)}) is confirmed. Thank you!`,
    `नमस्ते ${o.customer_name} जी! आपका ऑर्डर ${o.code} (${rupees(o.total)}) पक्का हो गया है। धन्यवाद!`));

  const count = (f: Filter) => (f === "all" ? all.length : all.filter((o) => o.status === f).length);
  const needle = q.trim().toLowerCase();
  const list = all.filter((o) => (filter === "all" || o.status === filter) && (!needle || `${o.code} ${o.customer_name} ${o.customer_phone}`.toLowerCase().includes(needle)));
  const today = new Date().toDateString(), yest = new Date(Date.now() - 864e5).toDateString();
  const dayOf = (o: Order) => { const d = when(o.created_at); const s = d.toDateString();
    return s === today ? tx(lang, "Aaj", "Today", "आज") : s === yest ? tx(lang, "Kal", "Yesterday", "कल") : d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }); };
  const groups: { day: string; rows: Order[] }[] = [];
  for (const o of list.slice(0, shown)) { const d = dayOf(o); const g = groups[groups.length - 1]; if (g?.day === d) g.rows.push(o); else groups.push({ day: d, rows: [o] }); }
  const pending = all.filter((o) => o.payment_status === "pending" && o.status !== "cancelled").reduce((s, o) => s + o.total, 0);
  const TABS: [Filter, string, string, string][] = [["all", "Sab", "All", "सब"], ["new", "Naye", "New", "नए"], ["confirmed", "Pakke", "Confirmed", "पक्के"], ["delivered", "Pahunch gaye", "Delivered", "पहुँच गए"]];

  return (
    <div className="space-y-4">
      <PageTitle>{tx(lang, "Orders", "Orders", "ऑर्डर")}</PageTitle>
      <div className="grid grid-cols-3 gap-3">
        <Box value={data ? String(data.stats.count) : "–"} label={tx(lang, "Kul orders", "Total orders", "कुल ऑर्डर")} />
        <Box value={data ? rupees(data.stats.paid_total) : "–"} label={tx(lang, "Paise mile", "Received", "पैसे मिले")} tone="leaf" />
        <Box value={data ? rupees(pending) : "–"} label={tx(lang, "Aane baaki", "Still to come", "आने बाकी")} tone="saffron" />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-1 overflow-x-auto rounded-xl bg-cream p-1" role="tablist">
          {TABS.map(([f, hi, en, hd]) => (
            <button key={f} role="tab" aria-selected={filter === f} onClick={() => { setFilter(f); setShown(PAGE); }}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold ${filter === f ? "bg-white text-plum-700 shadow-card" : "text-muted"}`}>{tx(lang, hi, en, hd)} <span className="text-xs opacity-70">{count(f)}</span></button>
          ))}
        </div>
        <input value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} placeholder={tx(lang, "Naam, phone ya order number", "Name, phone or order number", "नाम, फ़ोन या ऑर्डर नंबर")}
          className="min-h-10 min-w-0 flex-1 rounded-xl border border-line bg-white px-3 text-sm focus:border-plum-600 focus:outline-none focus:ring-4 focus:ring-plum-100" />
      </div>
      {err && <Notice tone="error">{err}</Notice>}
      {!data && !err && <div className="space-y-2">{[0, 1, 2].map((k) => <div key={k} className="skeleton h-14 rounded-xl" />)}</div>}
      {data && list.length === 0 && <Card className="py-8 text-center text-sm text-muted">{all.length === 0
        ? tx(lang, "Abhi koi order nahi. Jab customer website par order karega, wo yahan aur aapke email par aayega.", "No orders yet. When a customer orders on your website, it shows here and in your email.", "अभी कोई ऑर्डर नहीं। जब customer website पर ऑर्डर करेगा, वो यहाँ और आपके email पर आएगा।")
        : tx(lang, "Is mein koi order nahi.", "No orders here.", "इसमें कोई ऑर्डर नहीं।")}</Card>}
      {groups.map((g) => (
        <section key={g.day}>
          <p className="mb-1.5 px-1 text-xs font-bold uppercase tracking-[.12em] text-muted">{g.day}</p>
          <Card className="!p-0"><ul className="divide-y divide-line">
            {g.rows.map((o) => (
              <li key={o.id} className="px-4 py-3">
                <button className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 text-left" onClick={() => setOpen(open === o.id ? null : o.id)} aria-expanded={open === o.id}>
                  <b className="text-sm">{o.code}</b>
                  <span className="min-w-0 flex-1 truncate text-sm">{o.customer_name}{o.channel === "agent" && <span className="ml-1.5"><Pill tone="plum"><Icon name="bot" className="size-3" />AI</Pill></span>}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${o.payment_status === "paid" ? "bg-leaf-50 text-leaf" : "bg-saffron-50 text-[#9A6420]"}`}>
                    {o.payment_status === "paid" ? tx(lang, "Paise mile", "Paid", "पैसे मिले") : o.payment_method === "upi" ? tx(lang, "UPI baaki", "UPI pending", "UPI बाकी") : tx(lang, "Delivery par cash", "Cash on delivery", "Delivery पर cash")}</span>
                  <span className="rounded-full bg-cream px-2 py-0.5 text-xs text-muted">{STATUS_LABEL[lang][o.status]}</span>
                  <span className="w-20 text-right font-semibold">{rupees(o.total)}</span>
                </button>
                {open === o.id && (
                  <div className="mt-3 space-y-3 rounded-xl bg-cream/60 p-3 text-sm animate-rise">
                    <ul className="space-y-0.5">{o.items.map((i, k) => <li key={k} className="flex justify-between gap-2"><span>{i.name}{i.unit ? ` (${i.unit})` : ""} × {i.qty}</span><span className="text-muted">{rupees(i.amount)}</span></li>)}</ul>
                    <p className="text-xs text-muted">{o.customer_phone}{o.address ? ` · ${o.address}` : ""}{o.pincode ? ` · ${o.pincode}` : ""} · {shortTime(o.created_at)}</p>
                    {o.payment_method === "upi" && o.payment_status === "pending" && <p className="text-xs text-muted">{tx(lang, `UPI ka paisa seedha aapke account mein aata hai. Apne UPI app mein “Order ${o.code}” dekh kar yahan bataiye.`, `UPI payments go straight to your account. Check for “Order ${o.code}” in your UPI app, then mark it here.`, `UPI का पैसा सीधा आपके account में आता है। अपने UPI app में “Order ${o.code}” देखकर यहाँ बताइए।`)}</p>}
                    <div className="flex flex-wrap gap-2">
                      {o.payment_status === "pending" && confirmPay !== o.id && <Button variant="secondary" onClick={() => setConfirmPay(o.id)} icon="wallet">{tx(lang, "Paise mil gaye?", "Payment received?", "पैसे मिल गए?")}</Button>}
                      {o.payment_status === "pending" && confirmPay === o.id && (
                        <div className="w-full rounded-xl border border-saffron/40 bg-saffron-50 p-3">
                          <p className="text-sm font-semibold">{tx(lang, `Kya aapne ${o.payment_method === "upi" ? "apne UPI app / bank" : "haath"} mein ${rupees(o.total)} aate hue dekha?`, `Did you see ${rupees(o.total)} arrive ${o.payment_method === "upi" ? "in your UPI app / bank" : "in cash"}?`, `क्या आपने ${o.payment_method === "upi" ? "अपने UPI app / bank" : "हाथ"} में ${rupees(o.total)} आते हुए देखा?`)}</p>
                          <p className="mt-0.5 text-xs text-muted">{tx(lang, "Saheli paise khud nahi dekh sakti — sirf aap bata sakti hain.", "Saheli can't check payments itself — only you can confirm.", "सहेली पैसे ख़ुद नहीं देख सकती — सिर्फ़ आप बता सकती हैं।")}</p>
                          <div className="mt-2 flex gap-2">
                            <Button loading={busy === o.id} onClick={async () => { await patch(o, { payment_status: "paid" }); setConfirmPay(null); }} icon="check">{tx(lang, "Haan, mil gaye", "Yes, received", "हाँ, मिल गए")}</Button>
                            <Button variant="secondary" onClick={() => setConfirmPay(null)}>{tx(lang, "Abhi nahi", "Not yet", "अभी नहीं")}</Button>
                          </div>
                        </div>
                      )}
                      {o.payment_status === "paid" && <button onClick={() => patch(o, { payment_status: "pending" })} className="text-xs font-semibold text-muted hover:text-rose">{tx(lang, "Galti se mark kiya? Wapas kariye", "Marked by mistake? Undo", "ग़लती से mark किया? वापस कीजिए")}</button>}
                      {o.status === "new" && <a href={waConfirm(o)} target="_blank" rel="noopener" onClick={() => patch(o, { status: "confirmed" })}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#1E9E57] px-4 text-sm font-semibold text-white"><Icon name="whatsapp" className="size-4" />{tx(lang, "WhatsApp par pakka kariye", "Confirm on WhatsApp", "WhatsApp पर पक्का कीजिए")}</a>}
                      {(o.status === "new" || o.status === "confirmed") && <Button variant="secondary" loading={busy === o.id} onClick={() => patch(o, { status: "delivered" })} icon="check">{tx(lang, "Pahunch gaya", "Delivered", "पहुँच गया")}</Button>}
                      {o.status !== "cancelled" && o.status !== "delivered" && <button onClick={() => patch(o, { status: "cancelled" })} className="text-xs font-semibold text-muted hover:text-rose">{tx(lang, "Cancel kariye", "Cancel", "रद्द कीजिए")}</button>}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul></Card>
        </section>
      ))}
      {list.length > shown && <div className="text-center"><Button variant="secondary" onClick={() => setShown((s) => s + PAGE)}>{tx(lang, `Aur ${list.length - shown} orders dikhaiye`, `Show ${list.length - shown} more orders`, `और ${list.length - shown} ऑर्डर दिखाइए`)}</Button></div>}
    </div>
  );
}

function Box({ value, label, tone }: { value: string; label: string; tone?: "leaf" | "saffron" }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-3 shadow-card sm:p-4">
      <p className={`font-display text-lg leading-none sm:text-2xl ${tone === "leaf" ? "text-leaf" : tone === "saffron" ? "text-[#9A6420]" : ""}`}>{value}</p>
      <p className="mt-1 text-xs text-muted">{label}</p>
    </div>
  );
}
