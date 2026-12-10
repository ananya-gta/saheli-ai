# Saheli AI: the 10-minute script

**Pune finals, 11 Dec.** Read this out loud every day until the 11th.

---

## The one idea that makes it easy

You aren't giving 10 minutes of facts. You're telling **one story**, and you have only **three things** to remember:

> **1. Meena's problem → 2. Saheli solves it live → 3. Why it's built right, and why GoDaddy wins.**

Every feature fits into one of these three boxes. If you forget a line, look at the slide's title, say it out loud, and the rest comes back.

**Rule for the whole talk:** *show, don't list.* Features don't go on slides; you show them in the demo. The slides only say why they matter.

---

## Timing (the full 10 minutes)

| Time | Slide | Box | Main line (memorise only this) |
|---|---|---|---|
| 0:00–0:40 | Cover → Introducing Saheli AI | 1 | "Saheli means a friend who stays with you till the end." |
| 0:40–1:40 | Comic story (plays by itself) | 1 | (stay quiet) |
| 1:40–2:20 | Problem | 1 | "The talent is there. The way online isn't." |
| 2:20–2:50 | Solution | 2 | "She just talks. Saheli does the work." |
| 2:50–6:20 | Journey → **LIVE DEMO** | 2 | "Let's give Meena her shop. Live." |
| 6:20–7:20 | Architecture | 3 | "One GoDaddy server, and an AI agent with tools." |
| 7:20–8:20 | Trust & guardrails | 3 | "Claude proposes. Code validates. She approves." |
| 8:20–9:40 | GoDaddy · impact · next | 3 | "Saheli is a conversational front door to GoDaddy." |
| 9:40–10:00 | Thank you | — | "Har hunar ki apni dukaan." |

If you're running late, cut words on slides 6–8. **Never cut the demo.**

---

## What to say on each slide

Every line here is in **your own words**: short and spoken. Don't learn it word for word. Learn the **bold line** word for word, and know the rest in your own words.

### Cover (0:00)
*(Walk to the middle. Look at one judge. Smile. Take one breath. Press →.)*

### Introducing Saheli AI (0:00–0:40)
> "Good morning. I'm Ananya, and this is **Saheli AI**.
> Saheli means a woman's closest friend: someone who listens, understands, and stays with you till the end.
> That's exactly what we built: a Hindi-speaking AI business partner for women who run businesses from home.
> **Your business, online, in one conversation.**
> Let me show you who we built it for."

*(Press →. The story starts by itself.)*

### Story (0:40–1:40)
Stay quiet. Let the judges watch. When the last card appears, read it softly:
> "हुनर की कमी नहीं थी। बस एक आसान रास्ता नहीं था।"

### Problem (1:40–2:20)
> "Meena is illustrative, but every colony in India has her.
> **The talent is there. The way online isn't.**
> Four walls stop her:
> **language**: every tool speaks English and jargon;
> **know-how**: tools are made for laptops and forms, and she lives on her phone;
> **going online is a project**: a website, payments, updates, each needs someone technical;
> and **orders by hand**: a notebook and a call log.
> So her business never grows beyond her colony."

### Solution (2:20–2:50)
> "With Saheli, **she just talks, and Saheli does the work.**
> She speaks in Hindi, Hinglish or English. Saheli asks one simple question at a time, turns her photos into a catalogue, finds a real name on GoDaddy, and builds her shop.
> Three promises: Saheli **speaks her language**, **does the work**, and **asks before acting**. Nothing happens without her *haan*."

### Journey → LIVE DEMO (2:50–6:20)
> "Enough slides. **Let's give Meena her shop, live.**"

*(Click saheliai.com ↗. In the app, follow the demo order in the next section.)*

### Architecture (6:20–7:20)
> "Here's how it works, left to right.
> **Owners, customers, and even AI assistants** reach us through **GoDaddy DNS**: one wildcard record, so every shop gets its own address.
> Everything runs on **one GoDaddy VPS** in Docker.
> **Caddy** is the front door: it gives every shop HTTPS automatically, but only for shops that really exist, and serves the app and every shop as fast static pages.
> **FastAPI** is the brain. At its centre is the **Claude agent loop**: Claude doesn't just chat, it **uses tools**: it saves her profile, searches and checks domains on GoDaddy, proposes the website and writes a growth plan. Maximum 8 steps, 100 seconds, and **no tool that can spend money.**
> Around it: the site builder, orders, login, Saheli's Hindi voice with ElevenLabs and an open-source fallback, and an **MCP server for every shop**.
> Outside, four services: **Claude, GoDaddy's Domains API, ElevenLabs and Titan email.**
> Each module has one job. That keeps them loosely coupled: we can swap the voice engine or the database without touching the rest."

### Trust & guardrails (7:20–8:20)
> "An AI that builds a business has to be trusted. Our rule:
> **Claude proposes. Code validates. She approves.**
> Claude never writes HTML. It returns structured data, our code checks it, safe templates render it.
> Three examples: **no tool can spend money**. **Orders are idempotent**: a double tap never creates two orders, and the server recalculates every price. And **if GoDaddy or Claude fails**, retries and circuit breakers keep her work safe.
> On the right is what we **haven't** built yet. We'd rather be honest about it."

### GoDaddy · impact · next (8:20–9:40)
> "Why does this matter to GoDaddy?
> Saheli brings in women who would **never open a website builder.** Every shop is already built on GoDaddy: domains, server, DNS and email.
> And Saheli is a **front door to GoDaddy**: when she outgrows her shop, the dashboard's **'Aage badhiye'** ladder takes her step by step to her own domain, business email, **GoDaddy Airo**, and online payments. When she asks for a bigger redesign than Saheli can do, Saheli explains Airo in Hindi and opens it with her business details already copied.
> We measure what matters: signed up → built a shop → **got an order.** *(Say your real numbers here.)*
> Next: buying her own .com after one *haan*, a UPI gateway, more Indian languages, and reaching women through self-help groups."

### Thank you (9:40–10:00)
*(Press →.)*
> "**Har hunar ki apni dukaan.** Every skill deserves its own shop. Thank you."

*(Stop. Smile. Wait. Don't say "so yeah".)*

---

## The demo: one flow, every feature (3.5 minutes)

Prepare beforehand: **Safari**, logged in, 2 photos in the gallery, a shop name you checked the night before, sound on.

| # | Do | Say (one line) | Feature it shows |
|---|---|---|---|
| 1 | Tap the mic and speak: *"Main ghar se aam ka achaar banati hoon, Pune mein"* | "She just speaks." | Voice, Hinglish, agent interview |
| 2 | Let Saheli reply out loud | "And Saheli answers in a Hindi voice." | ElevenLabs voice |
| 3 | Upload 2 photos | "Photos become a catalogue: Claude Vision writes names and descriptions." | Vision |
| 4 | Ask for a name and show the domain cards | "Real names, real prices, live from GoDaddy." | Domains API, agent tools |
| 5 | Approval card → **Haan, banao** | "Nothing happens without her *haan*." | Human approval |
| 6 | Open the live site | "Her own shop, on HTTPS, inside saheliai.com." | Wildcard DNS + Caddy |
| 7 | Add to cart → order | "A customer orders: order number, UPI to *her* ID, WhatsApp." | Orders |
| 8 | Dashboard → the order is there → say *"price 300 kar do"* → refresh the site | "She edits her shop by voice." | Dashboard, edit by voice |
| 9 | Show "Aage badhiye" (optional, if time) | "And when she's ready to grow, Saheli takes her to GoDaddy." | Growth ladder, Airo |

**Not shown live, only mentioned** (if asked, or on slides): MCP server, admin dashboard, safety and reporting, failure drills.

**If anything breaks:** smile and say *"Live demos keep us humble. This is exactly why we built fallbacks."* Play the backup video. **Never debug on stage.**

---

## "How will I remember all this?"

1. **Learn only 9 bold lines** (one per slide). Everything else comes from the slide in front of you.
2. **Notes:** pressing **N** shows the slide's notes at the bottom, **but the audience sees them too**. Use **N** only while rehearsing. On stage, use a printed card or your phone.
3. **Paper backup:** print the timing table above on one card and keep it on the podium, or keep this file open on your phone. Looking at notes is completely normal; nobody will mind.
4. **Practice:** 2 full rounds every day out loud, standing, with **T** (the timer). Record one round on your phone and watch it.

---

## The fear: what actually helps

- **The first 40 seconds are the hardest.** Memorise them word for word. After that the story plays and you get 60 seconds to breathe.
- **Speak slowly.** Nerves speed you up. After every bold line, count *one, two* in your head.
- **Look at one face at a time,** a friendly judge, for a full sentence.
- **The mic:** a fist's width below your chin. Don't blow into it or tap it.
- **If your mind goes blank:** look at the slide, read its title out loud, take a breath. The line comes back. People only see a pause, and a pause looks confident.
- **Remember:** you know this product better than anyone in that room. You built it. You're not giving an exam; you're showing your work.

---

## Tough questions: short answers

| Question | Answer |
|---|---|
| "How is this different from other AI website builders?" | "Others make websites. Saheli makes a working business: orders, payments, follow-up, for a woman who only has to speak. And nothing happens without her *haan*." |
| "What if the business doesn't fit your 5 designs?" | "Saheli never refuses. Claude writes all the content for that business and picks the closest design; code checks it. A neutral services layout is next." |
| "Static websites? Isn't that limited?" | "On purpose: fast on cheap phones, almost free to serve, nothing to hack. Orders, enquiries and MCP go to the API." |
| "What's MCP?" | "Model Context Protocol. Every shop is an MCP server, so a customer's own AI assistant can see products and place an order." |
| "How does a shop live under saheliai.com?" | "A wildcard DNS record on GoDaddy points every name to our server. Caddy issues an HTTPS certificate on demand, but only after our API confirms the shop exists." |
| "How do you make money?" | "The shop is free, so the first step costs her nothing. Revenue: her own domain and email through GoDaddy, premium features, a share of payments once we add a gateway, and programmes that onboard women in groups." |
| "Where does Airo fit?" | "Saheli is the step before Airo. When she outgrows Saheli, we hand her to Airo with her business details ready. That's a new GoDaddy customer." |
| "What if Claude makes a mistake?" | "Claude never writes HTML or spends money. Its output is checked by code, and she approves it." |
| "What would you improve?" | "Postgres and Redis so we can run several servers, a background queue for builds, and a UPI gateway." |
| Something you don't know | "I don't want to guess. I'll check and come back to you." |
