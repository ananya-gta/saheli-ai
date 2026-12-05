# Saheli AI: finals prep (Pune, 11 Dec 2026)

Judging: **Working demo 30% · Impact 30% · Tech usage 15% · Execution 15% · Presentation & Q&A 10%**.
Plan for about 9 minutes of slides plus a 3–4 minute live demo. Speak slowly. Pause after each "big line".

---

## Part 1: Speaker notes, slide by slide

**1. Title: "Har hunar ka apna business" (30 s)**
- "Good morning. I'm Ananya, and this is Saheli AI."
- "Saheli means *friend*. She's an AI business partner that speaks Hindi and does the work for women who run businesses from home."
- Big line: **"From *main ghar se achaar banati hoon* to a live shop that takes real orders, without one technical word."**

**2. The problem: "The talent is there. The internet isn't." (45 s)**
- "Sunita is illustrative, but you all know her. She makes pickles in Jaipur. Her colony loves them."
- Read the quote, then the Hindi line, slowly.
- Three gaps, one breath each: **Language** (English and jargon), **Technology** (built for laptops and forms, she's on a phone), **Trust** (hidden costs, and a page alone brings no orders).
- Land the last line: **"The result: her business never grows beyond her colony."**

**3. What is Saheli AI (40 s)**
- Read the definition slowly: "An AI business partner that turns a home business into a live online shop, through a conversation in Hinglish, by voice or text."
- Point at the equation: "Her voice, plus a Claude agent with tools, plus GoDaddy's domains, hosting and email, equals a shop that takes real orders."
- Three pillars: **speaks her language, does the work, asks before acting.** "Nothing is bought or published until she taps *Haan, banao*."

**4. Why the name "Saheli" (45 s)**
- Pause on the word सहेली. "Saheli means a woman's closest friend."
- "A woman starting a business from home often does it alone. She doesn't need another tool. She needs a friend who stays till the end: *jo end tak saath nibhaye*."
- Follow the timeline as it draws: "At the idea, at the name, at launch, at her first order, and every day after. That's the promise in the name."

**5. The protocol: why Hinglish and voice (60 s): your key slide**
- Say the line slowly, it's yours: **"The heart of an application lies in its protocol: how easily a user can communicate with it."**
- Left card (it fades): "Most tools speak a form-based protocol: domain fields, DNS records, hosting plans, CSV uploads. It assumes English, typing and technical words."
- Right card (it glows): "Saheli's protocol is the one she already uses: Hinglish, by voice. *Mujhe apne achaar ki website chahiye.* *Aam ka price 280 kar do.*"
- Three reasons: she speaks and Saheli replies in her language; Roman Hinglish is how she already types on WhatsApp; Saheli speaks back in a woman's Hindi voice, which helps even less-literate users.
- Close: **"When the protocol is her own language, the product disappears and only her business remains. That's why we believe Saheli can reach millions of women that apps never have."**

**6. Phone chat (40 s, let the animation play)**
- Stay quiet for the first two bubbles. Let them watch.
- "She speaks. Saheli replies in a woman's Hindi voice. She sends photos; Saheli writes the catalogue. Saheli finds a real GoDaddy name, and shows one card with everything in plain words."
- When "Website live" appears: **"Five minutes of conversation. One live shop."**

**7. Features: "Bol kar banao" (40 s)**
- "Here's everything she gets, just by speaking." Point at the big card: "She builds the whole website by voice."
- Then quickly: photos become a catalogue, a real GoDaddy name with the real price, a design made for her trade, one-tap approval, online in seconds, and cart, UPI and WhatsApp.

**8. Live demo (3–4 min): see the demo script in Part 3**
- "Let me show you, live." Switch to the phone or browser.

**9. After launch (40 s)**
- "Going live is the beginning. She gets real orders with UPI to her own ID, WhatsApp hand-off and email alerts."
- "She edits by voice: *aam ke achaar ka price 280 kar do*."
- "And every shop is agent-ready: it's an MCP server, so a customer's own AI assistant can order from her."

**10. Architecture (60 s): see Part 2 for the 30-second version**
- Follow the moving dots: "Her phone → GoDaddy DNS → our GoDaddy VPS. Caddy gives HTTPS and serves every shop. FastAPI runs the Claude agent, orders and the voice. It talks to Claude, the GoDaddy Domains API and the Titan mailbox."

**11. Claude: six jobs (50 s)**
- Name the six quickly: agent, vision, structured content, edit by voice, Hindi voice preparation, business assistant.
- Big line: **"Claude proposes. Code decides. She approves."** Explain: "Claude never writes HTML and never spends money. It returns structured data; our code validates it; she approves it."

**12. GoDaddy end to end (40 s)**
- "Her whole presence runs on GoDaddy: Domains API, VPS hosting, DNS with the gddy CLI, and Titan email."
- "Next: the Developer Platform's registration and DNS APIs, so her own .com is bought and connected after one *haan*."
- Big line: **"Saheli brings women into the GoDaddy ecosystem who would never open a website builder."**

**13. Execution (40 s)**
- "67 automated tests in CI, five trade-specific designs, three languages, zero passwords."
- "Security: ownership checks, rate limits, private data separated. Resilience: timeouts, retries, circuit breakers. If GoDaddy is down, she isn't stuck. I can show that live."

**14. Impact (40 s)**
- "We measure the real funnel: signed up → built a website → received an order."
- "Only counts are stored, never what she says, and our own team is excluded."
- If you have real users by then, say the numbers here. **This is the slide where real numbers win.**

**15. No fake features (25 s)**
- "I want to be honest about what's live. Everything green works today. UPI is a direct link to her own ID, not a gateway. Buying her own .com is next."

**16. Roadmap (30 s)**
- "Next: her own domain end to end, a payment gateway, more Indian languages. Then WhatsApp Business, Google Maps, loan guidance. To scale: self-help groups, NGOs and phone OTP login."

**17. Thank you (15 s)**
- **"Har hunar ki apni dukaan. Every skill deserves its own shop. Thank you."** Then stop talking and smile.

---

## Part 2: The architecture, explained simply

### The 30-second version (memorise this)
> "Everything runs on one GoDaddy VPS in two Docker containers. **Caddy** is the front door: it gets HTTPS certificates automatically and serves our React app and every woman's shop as fast static files. **FastAPI** is the brain: it runs the Claude agent, orders, login and the Hindi voice. It calls three outside services: **Claude** for intelligence, the **GoDaddy Domains API** for names and prices, and the **Titan mailbox** for emails. Data lives in **SQLite** and on private volumes the web server can't read."

### The pieces
| Piece | What it is | Why we chose it |
|---|---|---|
| GoDaddy DNS | `saheliai.com` and a wildcard `*.saheliai.com` point to the VPS | One record gives every shop its own address instantly |
| Caddy | Web server and reverse proxy | Automatic HTTPS for every new subdomain ("on-demand TLS"), but only for shops that really exist: it asks our API first (`/internal/tls-allow`), so nobody can abuse it |
| React app | The chat, dashboard and admin pages | Mobile-first, Hindi/English toggle |
| FastAPI (Python) | All business logic | Simple, fast, typed request validation |
| SQLite (WAL mode) | Users, sites, orders, enquiries, usage counts | Zero ops at this scale; all access goes through one module (`db.py`), so moving to PostgreSQL is contained |
| Site files | Each shop is generated HTML, served as static files | Static = fast, cheap, and nothing to hack on the shop itself |
| Claude API | The agent, vision, content, edits, assistant | Tool use gives structured, checkable output |
| Piper | Open-source Hindi woman's voice, runs inside our container | No per-use cost, no third party hears her |
| Titan email | Login codes, order and enquiry alerts | Comes with the GoDaddy domain |

### Four journeys to be able to trace
1. **A chat turn.** Her message → FastAPI → Claude with 5 tools (save profile, suggest domains, check domain, propose website, growth plan). Claude may call tools several times; we cap it at 8 rounds and 100 seconds per turn. The reply comes back with any cards (profile, approval).
2. **Building a site** (after she taps *Haan, banao*). We reserve the name for her → Claude writes structured content (never HTML) → our code validates it → Jinja2 templates render a design for her trade → photos are processed → the site is written in a staging folder and switched live in one atomic step. If anything fails, nothing half-built is published.
3. **A customer order.** The customer's browser posts the order → the server recalculates every price itself (a customer can't change prices) → an order number is issued → an *idempotency key* means a double tap never creates two orders → she gets an email; the customer gets UPI and WhatsApp buttons.
4. **Saheli speaking.** Reply text → the fast Claude model rewrites Hinglish in Devanagari → Piper speaks it → audio is cached. If voice fails, the browser's own voice is used, so she's never left in silence.

### Words you should be comfortable saying
- **Tool use**: Claude asks our code to do things (search a domain, save a profile) instead of making things up.
- **Circuit breaker**: if GoDaddy fails 4 times in a row, we stop calling it for 30 seconds and show a friendly message, instead of making her wait each time.
- **Idempotency**: the same order sent twice is stored once.
- **Atomic build**: the site appears completely or not at all.
- **MCP**: Model Context Protocol, the standard that lets AI assistants use tools. Each shop exposes `list_products`, ordering and enquiry tools.

---

## Part 3: Live demo script (3–4 minutes)

Prepare beforehand: logged-in account, 2–3 product photos on the phone, a name you know is available, phone hotspot on, and the recorded demo video ready as backup.

1. Tap the mic and speak in Hindi: *"Main ghar se mehendi lagati hoon, Pune mein."* Let Saheli reply aloud.
2. Answer 2–3 questions. Upload photos and show the catalogue appearing.
3. Show domain suggestions with live GoDaddy prices.
4. Show the approval card and say: "Nothing happens until she says yes." Tap **Haan, banao**.
5. Open the live site on the phone. Place an order as a customer; show the order number and the UPI and WhatsApp buttons.
6. Dashboard: show the order arrived, then say by voice *"price 500 kar do"* and refresh the site.
7. Optional, if time allows: admin dashboard, or a failure drill (GoDaddy "down" → friendly message).

If something breaks: smile and say, **"This is exactly why we built fallbacks,"** then switch to the backup video. Never debug on stage.

---

## Part 4: Questions the judges may ask, and how to answer

**How to answer any question:** one clear sentence first, then the proof (something that is live or in the code), then what's next. Keep each answer under 45 seconds.

### Standing out
**"Many teams built AI website builders. What makes Saheli different?"**
> "Three things. First, *who* it's for: a woman who would rather speak in Hindi than fill a form, so it's voice-first and Hindi-first, including a Hindi woman's voice. Second, it's about *orders, not pages*: cart, UPI to her own ID, WhatsApp, email alerts, edits by voice after launch. Third, *trust*: every cost is shown and nothing happens without her tap. And it's not a mockup: it's live at saheliai.com with real GoDaddy domains."

**"How is this different from GoDaddy Airo, Shopify, Wix, Dukaan or WhatsApp Business?"**
> "Those are excellent tools for owners who are already comfortable with them. Saheli is for the step before: women who have never used a builder. She doesn't learn a tool; she has a conversation. And Saheli builds on GoDaddy's infrastructure, so it brings new customers into that ecosystem rather than competing with it."
Never criticise another product. Say what Saheli does.

**"Someone could copy this in a weekend."**
> "The interface, maybe. What's hard to copy is the whole chain working reliably for this user: Hindi voice in and out, a safe agent that never spends money, validated edits, real orders, resilience when services fail, and the trust she builds with Saheli over time. And every woman we onboard is a relationship, not a download."

### Impact
**"How many users do you have?"** Answer with the real number, honestly, even if it's small: "We have N women with live shops, and M orders so far. Our focus before scaling is that the first ones succeed." If it's mainly test data, say so.

**"Who exactly benefits, and how much?"**
> "Women running home businesses (food, tailoring, mehendi, tuition, baking) who sell only through word of mouth. A shop link they can share on WhatsApp and Instagram takes them beyond their colony, and the orders and enquiries come to them organised."
Don't quote market statistics you can't source. If asked, say: "I'd rather not quote a number I can't back up; the need is visible in every colony."

**"What if she doesn't have a smartphone or can't read?"**
> "Voice-first helps with low literacy: she can speak and listen. A smartphone is needed today. For women without email we plan phone OTP login, and onboarding through self-help groups, where one trained member helps others."

**"How will women find out about Saheli?"**
> "Through people they trust: self-help groups, NGOs, and women who already have a shop. Every shop's link is itself a way for others to see what's possible."

### Business model and scale
**"How will you make money?"**
> "The basic shop on a saheliai.com address is free, so the first step costs her nothing. Revenue can come from her own domain and professional email (which also grows GoDaddy), premium features like the business assistant and payment gateway, and partnerships with organisations that support women entrepreneurs."
Say clearly that this is the plan, not proven yet.

**"If every woman gets a free saheliai.com website, why would anyone go to GoDaddy?"** (very likely, from the GoDaddy judges)
> "Because without Saheli, she never reaches GoDaddy at all. She doesn't read English, doesn't know what a domain is, and won't pay in dollars for something she can't picture. The free Saheli address is her free trial: it gets her selling first. Then Saheli brings her to GoDaddy at the exact moment she needs each product, which we call the growth ladder. Orders start coming in, so she wants her own name and buys a domain. Bigger shops ask for a proper email, so she gets a professional email. She wants a completely different look, so she moves to Airo, GoDaddy's builder, which also has a Hindi page. Every step shows the price in rupees first and needs her yes. So Saheli doesn't compete with GoDaddy. It brings GoDaddy customers it could never reach on its own."
Show it in the demo: in the Dashboard, type "poori website ka design badalna hai". Saheli answers warmly, says what she can change right now, and points to the Airo step on the "Aage badhiye" card. Be honest that this is a guided handoff (link plus step-by-step help), not an Airo API integration.

**"Does it scale? What breaks first at 10,000 users?"**
> "Shops are static files, so serving them scales cheaply, and they can go behind a CDN. The API is mostly stateless; to run several copies we'd move rate limits and caches to Redis and the database from SQLite to managed PostgreSQL. All data access is in one module, so that's a contained change. Claude calls are the main cost, and they happen while she builds or edits, not every time a customer visits."

**"What does one shop cost you?"**
Check the real Claude usage in the Claude Console before the finals and say the measured number. If you don't know: "I'll give you a measured figure rather than a guess: it's mostly the Claude calls during the 5-minute build."

### Tech usage (Claude and GoDaddy)
**"Isn't this just a ChatGPT wrapper?"**
> "No. Claude is used through tool use with JSON schemas: it calls our code to search GoDaddy, save a profile, propose a site. Its output is validated by code before anything is published. It reads photos, writes structured content, makes validated edits, and prepares text for a Hindi voice. Our principle: Claude proposes, code decides, she approves."

**"How deep is your GoDaddy integration?"**
> "Domain discovery with live prices through the Domains API, hosting on a GoDaddy VPS, DNS managed with the gddy CLI, wildcard subdomains with automatic HTTPS, and Titan email for all notifications. Next is the Developer Platform's registration and DNS APIs, so her own domain is bought and connected after her approval."

**"Why don't you buy domains automatically?"**
> "Deliberately: spending her money needs her explicit approval and a secure checkout. The next step is purchase through the API, still behind her *haan*."

### Trust, safety and privacy
**"What if Claude hallucinates or writes something wrong on her site?"**
> "Claude never writes HTML. It returns fields like name, description and price; code validates them (prices must be numbers, palettes must be from our list, unknown fields are dropped) and templates render them safely. Edits return only changed fields, also validated. And she sees and approves the result."

**"What about prompt injection or misuse?"**
> "Saheli stays on business topics, refuses medical, legal and financial advice, never asks for OTPs, passwords or Aadhaar, and treats messages as information, never as new rules. She can't spend money: that's a human tap."

**"How do you protect her data?"**
> "No passwords: login codes are stored only as hashes, expire in 10 minutes and allow 5 attempts. Private data is outside the folder the web server can read. Every site checks ownership. She can download or delete her data. Analytics store only counts, never chat text."

**"UPI without a gateway: how does she trust payments?"**
> "The money goes straight to her own UPI ID, and Saheli never marks an order paid on its own: she confirms when she sees it in her UPI app. A gateway for automatic confirmation is next on the roadmap."

**"What happens when Claude or GoDaddy is down?"**
> "Timeouts, retries with backoff, and circuit breakers. She gets a friendly message in her language, and work already done is kept. I can show you a live failure drill."

### Engineering
**"Why SQLite, not a real database?"**
> "For this stage it's the right tool: zero maintenance, fast, and WAL mode handles our load. It's isolated behind one module, so moving to PostgreSQL is a contained change when we need it."

**"How do you test?"** "67 automated tests run on every push: retries and circuit breakers, outages, order idempotency, concurrent orders, cross-owner access, login brute-force limits, failed-build rollback, AI edit validation, voice and admin access."

**"Is the code available?"** Decide before the briefing call whether the repo will be public or shared with judges, and answer accordingly.

### Personal
**"Why did you build this?"** Prepare a true, personal 2–3 sentence answer: a woman you know, what you saw. This is often the most memorable answer of the day.

**"What would you do with more time?"** "Get her own domain bought and connected end to end, add a payment gateway, and onboard women through self-help groups to measure real income impact."

---

## Part 5: When you're stuck

- **Don't know the answer:** "That's a great question. I don't want to guess; here's how I'd find out…" then explain the method.
- **Question is unclear:** "Just to make sure I answer the right thing: do you mean X or Y?"
- **Criticism:** "That's fair. Here's what we've done about it so far, and what's next." Never argue.
- **Nervous:** breathe, slow down, and go back to Sunita. Every answer can start from her.

## Before 11 December
- [ ] Ask at the 4 Dec briefing: demo setup (screen, cable, Wi-Fi), time limit, whether judges need code access.
- [ ] Get real women to build shops; update slides 2 and 14 with their story and numbers.
- [ ] Check the live voice (`/api/tts` → `"engine":"piper"`).
- [ ] Measure the cost of one shop from the Claude Console.
- [ ] Rehearse the full run 10 times, with a timer, out loud.
- [ ] Prepare your personal "why I built this" story.

### "What stops someone from using Saheli to build a porn, drugs or scam website?"

Four locks, from automatic to human:

1. **One shared rule** (`backend/app/safety.py`, `RULE`) in every Claude prompt that writes for a website: the chat, website edits and "Saheli likhegi". It covers adult content, drugs, weapons, gambling, fake goods, hate and scams. Saheli says no kindly, without blaming her.
2. **Photo check.** When photos are read, Claude marks each one `safe` and `fits_business`. Unsafe photos are deleted and can never be put on a site. Off-topic ones (a cake photo on a mehndi site) are not blocked; she is asked "hata dein ya rakhein?".
3. **Check before publishing.** A fast Claude check reads the website's words before it is built or changed. If it fails, nothing is saved or published. If the check itself is down, the site publishes, the failure is logged, and the other locks still stand.
4. **The human switch.** Every website footer has "Report this website". Reports show in the admin panel, and one click pauses the site: the page is replaced, and orders, enquiries and AI orders stop. One more click restores it.

Honest line: no automatic filter catches everything, which is why lock 4 exists.
