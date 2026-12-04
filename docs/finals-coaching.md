# Saheli AI: finals coaching (Pune, 11 Dec 2026)

This adds to `finals-prep.md`, which already has speaker notes for every slide, the architecture, the demo script
and about 25 judge questions with answers. This file covers what's missing: **the 10-minute cut**, stage nerves,
your story, standing out, Airo and money, a system-design review, the weak spots judges can find, and a 7-day plan.

> Anything marked **[FILL]** has to be in your own true words. Judges notice a made-up story at once,
> and a true one that's simple beats a polished one that's false.

---

## 0. The most important fix: your plan is about 13 minutes long, and you have 10

`finals-prep.md` plans about 9 minutes of slides plus a 3–4 minute demo. Within 15 minutes that probably means
**10 minutes of presentation and 5 of Q&A**. Ask the organisers at the 4 Dec briefing whether the demo counts
inside the 10. Plan for yes.

### The 10-minute running order
| Time | Slide(s) | What happens |
|---|---|---|
| 0:00–0:40 | 1 Title + your hook | Hook (below), your name, one line about what Saheli is |
| 0:40–1:40 | 2 Problem | Sunita, three gaps, "never grows beyond her colony" |
| 1:40–2:40 | 4 + 5 Name and protocol | Merge them: "Saheli = friend" in 15 s, then the protocol line, which is your strongest idea |
| 2:40–6:10 | **LIVE DEMO** (3.5 min) | Demo worth 30% of the score, so it gets the biggest block |
| 6:10–7:10 | 10 + 11 Architecture and Claude | 30-second architecture, then "Claude proposes, code decides, she approves" |
| 7:10–7:50 | 12 GoDaddy | End to end on GoDaddy, plus the Airo bridge (section 4) |
| 7:50–8:40 | 14 Impact + 15 Honesty | Real numbers, then what's not built yet |
| 8:40–9:30 | 16 Roadmap and money | 3 items only |
| 9:30–10:00 | 17 Close | The closing line, then stop |

**Slides to cut or flash in under 10 seconds:** 3 (What is Saheli; the hook covers it), 6 (phone animation; the live
demo replaces it), 7 (features; the demo shows them), 9 (after launch; show it in the demo), 13 (execution; keep
one line: "67 tests in CI, and a failure drill I can run live"). Keep these as **backup slides** after Thank You and
jump to them in Q&A ("Good question, I have a slide on that").

Rehearse with a stopwatch. If you're over, cut words, not the demo.

---

## 1. Your first 40 seconds (write it out, learn it word for word)

The opening is the only part to memorise exactly. Once you're past it, your nerves drop.

> *(Walk to the centre, stand still, look at one friendly face, smile, breathe once.)*
>
> "**Main ghar se achaar banati hoon.** *(pause)* I make pickles at home.
> Millions of women in India could say that sentence. Very few of them could say the next one:
> **'…and here's my website, order karo.'**
> *(pause)*
> I'm Ananya, and this is **Saheli AI**: a Hindi-speaking AI friend that turns that first sentence into a live
> shop taking real orders, in about five minutes of conversation, without one technical word."

Why this works: it starts in Hindi, which surprises people and gets attention; it shows the gap in two sentences;
and the promise ("five minutes, no technical word") is exactly what your demo will prove.

### The close (last 20 seconds)
> "We started with one sentence: *main ghar se achaar banati hoon.* Saheli adds the second one.
> **Har hunar ki apni dukaan.** Every skill deserves its own shop. Thank you."
> *(Stop. Smile. Don't add "so yeah" or "that's it". Wait for questions.)*

---

## 2. "How did you come up with the idea?" (your story)

Judges almost always ask this, and it's your best chance to be memorable. Use this shape, **with your real details**:

1. **Who you saw** **[FILL]**: a real woman (aunt, neighbour, didi, mother's friend) who sells something from home.
   One detail makes it real: *"Her rajma-chawal tiffins were famous in our lane, but every order came through her phone's call log."*
2. **The moment** **[FILL]**: what made you notice the gap. Maybe she asked you to "make a website", or you saw her
   give up on a builder, or someone asked "where can I order?" and there was nowhere to send them.
3. **The insight** (yours already, keep it): *"She didn't lack skill or effort. Every tool spoke a language she
   doesn't: English, forms, DNS. So I asked: what if the tool spoke hers?"*
4. **Why the name:** *"Saheli, a friend who stays till the end: jo end tak saath nibhaye."*

Example answer, to replace with the truth:
> "It started with [Kamla aunty] in my [colony]. Her [pickles] were the best I've tasted, but she only sold to people
> who already knew her. I tried to set up a website for her myself and realised every step asked her a question in
> English she couldn't answer. I thought: the problem isn't her, it's the protocol. So I built a friend who speaks
> her language and does the technical work for her."

If there wasn't one person, say so honestly: *"I kept noticing the same pattern…"* is fine. Don't invent an aunty.

---

## 3. How Saheli stands out (others will have similar ideas)

Expect 2–4 other "AI website builder for small businesses" teams. **Don't argue that the idea is unique; show that
your execution is deeper.** The five differences to name:

| Usual hackathon project | Saheli |
|---|---|
| English chat box, maybe a Hindi translation | **Voice in and voice out, in Hindi**, a woman's voice running on our own server; Hinglish rewritten in Devanagari so it sounds natural |
| Generates a pretty page | Generates a **shop**: cart, order numbers, UPI to *her* ID, WhatsApp, email alerts, order status |
| Demo stops at "site created" | Continues **after launch**: edit by voice, enquiry summaries, marketing posts, readiness score |
| LLM writes HTML or takes actions directly | **Claude proposes, code decides, she approves**: structured output, validation, an approval card, no tool that can spend money |
| Runs on localhost or a free host | **Live on GoDaddy**: real Domains API prices, VPS, wildcard HTTPS, Titan email, 67 tests in CI, failure drills |
| Nothing for AI agents | Every shop is an **MCP server**, so customers' AI assistants can order |

**One-sentence version (memorise):**
> "Others make websites. Saheli makes a *working business* (orders, payments, follow-up) for a woman who only has
> to *speak*, and she never loses control because nothing happens without her *haan*."

**Things that make judges remember you:**
- Let Saheli **speak aloud in Hindi** during the demo. Check the venue audio; take a small speaker if needed.
- **The live failure drill:** "Let me break GoDaddy on purpose" (admin header `X-Saheli-Fault: godaddy`), and show the
  friendly message. Almost no team shows resilience live. Only do it if you've rehearsed it 5 times.
- **Let a judge order something:** put a QR code to a demo shop on the last slide. "Scan it, order something, and
  watch it arrive in my dashboard." That's interactive and memorable. Test it on venue Wi-Fi or mobile data.

---

## 4. Airo, and how Saheli makes money

### What you have now: static websites. Is that a weakness?
No; say it with confidence. **Static is a design choice:** shops load fast on cheap phones and 3G, cost almost
nothing to serve, can go behind a CDN, and have no server code that can be attacked. The *dynamic* parts (orders,
enquiries, MCP) go to the API. Every edit regenerates the static files.

Limits to admit if asked: no stock count, no customer accounts, no order tracking page for the customer, and
searching or filtering products is limited. These are roadmap items.

### How Airo fits in (GoDaddy judges will care about this)
Airo is GoDaddy's AI that helps owners build sites, logos and marketing **inside GoDaddy's products**. Don't call
Saheli "better than Airo". Present Saheli as **the on-ramp to Airo**:

> "Airo is great for an owner who's already comfortable in GoDaddy's builder. Saheli reaches the woman one step
> before that: Hindi, voice-first, a first website in five minutes. As her business grows, Saheli **graduates** her
> to GoDaddy: her own .com, Airo-built websites and logos, professional email, GoDaddy Payments. **Saheli brings new
> customers; GoDaddy keeps them for life.**"

**The integration path (in stages, say it like this):**
1. **Today:** GoDaddy Domains API, VPS, DNS, Titan, so she's already a GoDaddy customer at the infrastructure level.
2. **Next:** registration and DNS APIs on the Developer Platform, so after her *haan* her .com is bought and connected.
3. **Then: "Upgrade to Airo".** Saheli already has a structured **business profile** (name, trade, city, products,
   prices, photos, tone). That's exactly what Airo needs to start. Saheli hands it over through a partner API (when one
   exists), so Airo builds the full site, logo and campaigns *without asking her again*. Saheli stays the Hindi
   voice in front; Airo is the engine behind.
4. **Saheli as a Hindi voice layer on GoDaddy tools:** she says *"Diwali offer bana do"*, and Saheli calls Airo or
   GoDaddy APIs to do it.

Be honest: *"Airo doesn't have a public partner API today as far as I know, so step 3 depends on GoDaddy. Our side,
the structured profile, is ready."*

### Business model (freemium + partner revenue)
| Who pays | For what | Why it works |
|---|---|---|
| **Nobody, at first** | Free shop on `name.saheliai.com` | Removes the first barrier; she pays only after she earns |
| **Her (small amounts)** | Saheli Plus at about ₹99–199/month **[check price with real costs]**: her own .com connected, custom email, WhatsApp Business alerts, monthly voice insights, more products | Priced below a tiffin's profit for the month; she pays only once orders are coming |
| **GoDaddy (partner)** | Referral / revenue share on domains, email, hosting and Airo upgrades | Every Saheli user is a new GoDaddy customer, from a segment GoDaddy struggles to reach |
| **Payments** | A small share of a payment-gateway fee once a gateway is integrated | Revenue grows as *her* sales grow, so incentives line up |
| **Institutions (B2B2C)** | NGOs, self-help-group federations, state livelihood missions and CSR programmes pay to onboard cohorts of women | Those groups already have budgets for women's digital inclusion |

**Unit economics:** measure your real Claude cost per build in the Claude Console before Pune (it's mostly the Haiku
and Sonnet calls during the 5-minute build). Then you can say: *"A shop costs us about ₹X to build and almost nothing
to serve, because it's static."* A measured number earns trust.

**If asked "why would a poor woman pay?":** *"She doesn't pay to start. She pays only after Saheli has brought her
orders, and less than what one order earns her."*

---

## 5. System-design review: what's good and what to improve

### Good practices you implemented (and can name)
| Practice | Where | Say it as |
|---|---|---|
| **Separation of concerns:** one module per job | `agent.py`, `orders.py`, `sitegen.py`, … | "Each module has one job, so the AI layer can't touch payments" |
| **LLM output treated as untrusted:** structured tool calls, JSON schema, validation, templates with auto-escaping | `sitegen.py`, `editor.py`, `agent.clean_profile` | "Claude proposes, code decides" |
| **Least privilege for the agent:** no purchase tool, human-in-the-loop approval | `agent.py` TOOLS | "The safest tool is the one that doesn't exist" |
| **Resilience:** timeouts, retries with exponential backoff and jitter, circuit breaker (4 failures → open for 30 s), graceful degradation | `resilience.py`, `godaddy.py`, `claude.py` | "Every external call can fail, so we planned for it" |
| **Idempotency:** `Idempotency-Key` on orders; numbers assigned inside `BEGIN IMMEDIATE` | `orders.py` | "A double tap never creates two orders" |
| **Atomicity:** write to a temp file then rename; build in staging then publish with one rename; per-site lock | `sitestore.py` | "A site appears whole or not at all" |
| **Server-side pricing:** customer prices ignored, recalculated on the server | `orders.py` | "The browser can't change the price" |
| **Fail-safe configuration:** production refuses to start with unsafe settings | `config.py` | "Secure by default" |
| **Defence in depth:** hashed OTPs and tokens, rate limits, ownership checks returning 404, HttpOnly cookies, on-demand TLS allow-list | `auth.py`, `main.py`, Caddyfile | |
| **Static/dynamic split:** shops static, API only for actions | Caddy + FastAPI | "Reads are free, writes go to the API" |
| **Observability:** request IDs, one error format, `/api/health` with breaker states | `main.py` | |
| **Model tiering:** Sonnet for reasoning, Haiku for cheap jobs | `config.py` | "Use the cheapest model that does the job" |
| **Privacy by design:** analytics store only counts; admins excluded | `admin.py` | |
| **Tests + CI:** 67 tests, including failure cases and security cases | `backend/tests`, GitHub Actions | |

### Honest limits and improvements (know these before a judge finds them)
| Limit today | Why it matters | Fix (your answer) |
|---|---|---|
| **One server, one API process.** Rate limits are in memory, and site locks are `threading.RLock` in one process | You can't run 2 API copies safely; one server is a single point of failure | Redis for rate limits and locks (or DB row locks); several API copies behind a load balancer |
| **SQLite** | One writer at a time; fine for thousands of shops, not millions | Managed PostgreSQL; easy because all queries are in `db.py` |
| **Site files on a local Docker volume** | Lost if the VPS disk fails; can't share between servers | Object storage (S3-style) + CDN; nightly backups now **[check: do you have backups? If not, set up a daily cron copy before Pune]** |
| **Builds run inside the request** (Claude + photos ≈ tens of seconds) | Ties up workers when many people build at once | Background job queue (Celery/RQ/arq) + progress over SSE/WebSocket |
| **No payment confirmation** (UPI intent only) | Owner must check manually; customer can claim payment falsely | UPI gateway with webhooks (Razorpay/Cashfree, or GoDaddy Payments if available in India) |
| **Email-only login** | Many target users don't have or use email | Phone OTP / WhatsApp login |
| **No stock or availability** | Orders for sold-out items | `stock` field + "sold out" toggle by voice |
| **Spam orders and enquiries on public endpoints** (rate-limited by IP only) | Fake orders could annoy an owner | CAPTCHA/Turnstile, phone verification for COD, owner "block number" |
| **Claude cost and outages** | Main variable cost and dependency | Caching, prompt caching, Haiku where possible; the fallbacks already exist |
| **Monitoring** is logs + health check | You'd find out about outages late | Uptime alerts, metrics (Prometheus/Grafana or a hosted service), error tracking (Sentry) |

**How to answer "What would you improve?"** Pick three and say them confidently:
> "To go from hundreds to hundreds of thousands: first, Postgres and Redis so the API can run several copies;
> second, a job queue so builds run in the background; third, a real UPI gateway and phone login. The code is ready
> for this: data access is in one module and the services already have clear boundaries."

Admitting limits with a clear plan scores **higher** than pretending there are none.

---

## 6. Hard questions about weak spots (new ones, beyond finals-prep.md)

**"These are just template sites. Five templates: won't every shop look the same?"**
> "Each shop combines one of five trade designs with Claude-written content, a chosen palette, and *her own photos*,
> so two bakeries look related but not identical. And honestly, for her, a reliable shop that works on a cheap phone
> matters more than a unique layout. Per-shop design variety is next on our list."

**"What if a customer places fake orders?"**
> "Orders are rate-limited and never marked paid automatically; she confirms payment herself, so a fake order costs
> her nothing. Next we'll add phone verification for cash on delivery."

**"Can someone build a shop selling something illegal, or use a celebrity's name?"**
> "Claude's interview stays on legitimate home businesses and refuses unsafe topics. We'd add a review queue and
> report button before scaling. Every shop is tied to a verified email, so it's accountable." **[check: is there a
> report or takedown path? If not, say "we'd add" not "we have"]**

**"What happens to her website if Saheli shuts down?"**
> "She can download all her data today. Moving her to her own GoDaddy domain and hosting is exactly our next step,
> so her shop belongs to her, not to us."

**"Speech recognition only works in Chrome?"**
> "Voice input uses the browser's speech recognition, which is best in Chrome, and most Android phones in India use
> Chrome. Typing always works. Server-side speech recognition (for example Whisper) is the upgrade."

**"Why SQLite? Why not microservices / Kubernetes?"**
> "Deliberately simple: one VPS, two containers, zero-ops database. Premature complexity is a risk for a small team.
> Boundaries are clean, so we can split when real load demands it."

**"Is your data in India?"** **[check your VPS region]** If yes: "Yes, the server is in India." If not:
"It's on a GoDaddy VPS in [region]; we'll move to an Indian region before handling payments, for the DPDP Act."

**"How do you know women actually want this?"** Real evidence only: names of women who tried it, what they said,
anything they ordered. **Before Pune, get 3–5 real women to use it and quote one.** This is the strongest thing you
can do this week for the 30% Impact score.

**"What did you personally build? Did you use AI to code it?"**
Answer honestly. A good line: *"I designed the product and the architecture, and I used AI coding tools to move fast,
the same way professional teams do. I can walk you through any part of the code."* Then make sure that's true:
section 7.

**"What was the hardest problem?"** Have one real story ready **[FILL]**. Good candidates: making Hinglish sound
natural in a Hindi voice (the Devanagari rewrite); stopping the agent from making things up about domains (tool use
with live checks); building sites so a failure never leaves half a shop (staged builds).

**When you don't know:** *"I don't know that number exactly; I'll check and come back to you."* Never guess a number.

---

## 7. Knowing the code inside out (5-day plan)

About 4,300 lines of Python. Read in this order, one hour each, and say out loud what each function does.

| Day | Read | Be able to explain |
|---|---|---|
| 1 | `main.py`, `config.py` | Every route; how a request is checked (auth, rate limit, ownership); production safety checks |
| 2 | `agent.py`, `claude.py` | The tool loop: the 5 tools, 8 rounds, 100 s budget; `clean_profile`; what happens when Claude fails halfway |
| 3 | `sitegen.py`, `design.py`, `sitestore.py`, a template | Claude → JSON → validation → Jinja2 → staging → rename |
| 4 | `orders.py`, `storefront.py`, `auth.py` | Idempotency, server pricing, order numbers; MCP JSON-RPC; OTP hashing and sessions |
| 5 | `resilience.py`, `voice.py`, `godaddy.py`, `admin.py` | Circuit breaker states; voice pipeline and fallback; analytics privacy |

Then ask me (Claude) to **quiz you**: "Ask me 10 hard questions about agent.py". Practice until you answer without
looking.

---

## 8. Stage nerves and presence (first time on a mic)

**Before the day**
- Rehearse the full 10 minutes **out loud, standing, at least 8 times**, at least twice in front of people.
  Record yourself on your phone once and watch it (painful, very useful).
- Learn the first 40 seconds and the close word for word. Know the rest by *key line per slide*, not a script.
- Plan clothes you're comfortable in; something with a pocket or waistband helps with a clip mic. Comfortable shoes.

**On the mic**
- Handheld mic: hold it **a fist's width below your chin**, and keep it there when you turn your head.
  Clip mic: clip it at the centre of your chest. Don't tap or blow into it; say "Good morning" to test.
- Speak **20% slower than feels normal**. Nerves speed you up. Pause after every big line and count *one, two*.
- Nerves are normal and invisible to others. If your voice shakes: pause, breathe out slowly, sip water, continue.

**Body**
- Stand still with feet shoulder-width apart; don't sway. Move only when changing sections.
- Hands: open, at waist height, or one holding the clicker. Not in pockets, not crossed.
- Eye contact: talk to one judge for a full sentence, then the next. Look at the audience, not the screen.

**Being playful without looking silly**
- One light moment is enough. Natural ones: Saheli speaking Hindi out loud (people smile); *"Saheli always asks
  permission. More than my younger brother does."*; letting a judge place an order.
- Smile when you say Hindi lines; your warmth is part of the product's story.
- Don't do jokes that need a laugh to work. Don't apologise ("sorry, I'm nervous"); just continue.

**If something goes wrong**
- Demo fails: *"Live demos keep us humble. This is why we built fallbacks."* Switch to the backup video. Never debug
  on stage.
- You forget what to say: look at the slide, read the title aloud, take a breath; the key line comes back.
- You don't understand a question: *"Just to be sure, do you mean …?"*
- A judge is harsh: thank them, take it seriously: *"That's a fair point. Here's how we'd handle it…"*

**In Q&A**
- Listen to the whole question; pause one second; answer the key point in one sentence; give proof; stop.
- Under 45 seconds per answer. Shorter answers mean more questions, and each one is another chance to score.

---

## 9. Checklist for demo day

- [ ] Ask at the 4 Dec briefing: does the demo count in the 10 min? Projector input (HDMI/USB-C)? Can you mirror the
      phone? Audio for the laptop? Internet?
- [ ] Two internet paths: venue Wi-Fi + your phone's hotspot (and a second phone's)
- [ ] Demo account logged in on both laptop and phone; names checked as available the night before
- [ ] Product photos in the phone's gallery; backup video downloaded **offline** on the laptop
- [ ] Slides offline (`docs/finals.html` opened locally), plus a PDF copy on a USB stick
- [ ] Charger, HDMI/USB-C adapter, clicker, small Bluetooth speaker for Saheli's voice
- [ ] Phone on Do Not Disturb; laptop notifications off; browser tabs closed except what you need
- [ ] Server: `/api/health` green that morning; don't deploy anything new in the last 48 hours
- [ ] Real numbers for the impact slide written on a card (users, shops, orders)
- [ ] Water bottle

---

## 10. The next 7 days

| Date | Do |
|---|---|
| 4 Dec (today, briefing) | Ask the timing and setup questions. Cut slides to the 10-minute order (section 0) |
| 5 Dec | Get 3–5 real women to use Saheli; collect one quote and real numbers. Write your origin story (section 2). Read code day 1 |
| 6 Dec | Measure Claude cost per build; check VPS region and backups. Code day 2. First full timed rehearsal |
| 7 Dec | Code day 3. Add a QR-code slide for "judge places an order". Rehearse in front of someone |
| 8 Dec | Code day 4. Practise the failure drill 5 times. Ask Claude to quiz you on Q&A |
| 9 Dec | Code day 5. Two full rehearsals with a stopwatch, recorded once |
| 10 Dec | Freeze the code. Pack everything (section 9). One calm rehearsal, then rest; sleep early |
| 11 Dec | Arrive early, test projector/audio/internet, check health, breathe. You built something real. |
