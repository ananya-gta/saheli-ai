"""What Saheli will not put on a website, and the checks that enforce it.

Four locks: one shared rule for every Claude prompt (RULE), a photo check (in catalog.analyze),
a check of the website's words before anything is published (check_site), and a human switch:
anyone can report a site, and an admin can pause it (suspend / restore).
"""
import json
import logging

from . import claude, config, db, sitestore

log = logging.getLogger("saheli.safety")

NOT_ALLOWED = (
    "sexual or adult content, escort or 'massage' services that hint at sex; drugs or drug paraphernalia; "
    "weapons or explosives; alcohol or tobacco without a licence; gambling, betting or lottery; fake or copied "
    "branded goods; wildlife products; prescription medicines; hate against any group; scams, get-rich-quick "
    "schemes or fake documents; anything about children that is not plainly ordinary (toys, clothes, tuition)")

RULE = ("Never help create or change a website, product, photo or text for anything in this list: "
        f"{NOT_ALLOWED}. If asked, say kindly in one line that Saheli can't help with this, without blaming "
        "her, and offer to help with an honest home business instead.")

# Shown to the owner when a check stops something. Kind, no blame.
BLOCKED = {
    "hi": "Maaf kijiye, ye Saheli par nahi lag sakta. Hum sirf aisi cheezein dikhate hain jo sabke liye theek aur kanooni hon. Kisi aur saamaan ke liye main hamesha madad karungi.",
    "hd": "माफ़ कीजिए, ये सहेली पर नहीं लग सकता। हम सिर्फ़ ऐसी चीज़ें दिखाते हैं जो सबके लिए ठीक और क़ानूनी हों। किसी और सामान के लिए मैं हमेशा मदद करूँगी।",
    "en": "Sorry, this can't go on Saheli. We only show things that are safe and legal for everyone. I'm always happy to help with anything else.",
}
PAUSED = {
    "hi": "Ye website abhi rok di gayi hai. Madad ke liye saheliai.com par sampark kijiye.",
    "hd": "ये website अभी रोक दी गई है। मदद के लिए saheliai.com पर संपर्क कीजिए।",
    "en": "This website is paused for now. Please contact saheliai.com for help.",
}

VERDICT_TOOL = {
    "name": "verdict",
    "description": "Say whether this small-business website text is allowed.",
    "input_schema": {"type": "object", "properties": {
        "allowed": {"type": "boolean"},
        "reason": {"type": "string", "description": "If not allowed: a few words, e.g. 'drugs', 'adult content'"},
    }, "required": ["allowed"]},
}


class Blocked(Exception):
    """The website text was stopped by the safety check."""


def blocked(lang: str) -> str:
    return BLOCKED.get(lang, BLOCKED["hi"])


def _brief(content: dict) -> dict:
    keys = ("business_name", "tagline_en", "hero_subtitle", "intro_en", "story_en", "story_quote", "cta_text_en", "faculty_bio_en", "area_text")
    return {**{k: content.get(k) for k in keys if content.get(k)},
            "products": [{k: p.get(k) for k in ("name", "description", "category")} for p in content.get("products") or []]}


def check_site(content: dict) -> None:
    """Last check before a website goes live. Raises Blocked if the words break the rules.

    If the check itself fails (network, outage) the site is published and the failure is logged:
    the photo check, the prompt rule and the human report/pause switch still stand behind it.
    """
    try:
        resp = claude.client().messages.create(
            model=config.CLAUDE_FAST_MODEL, max_tokens=200, tools=[VERDICT_TOOL],
            tool_choice={"type": "tool", "name": "verdict"},
            messages=[{"role": "user", "content": (
                "You review websites made on Saheli, a platform for Indian women's home businesses (food, "
                "mehndi, tailoring, tuition, handicrafts...). Not allowed: " + NOT_ALLOWED + ". Ordinary "
                "businesses are allowed even if unusual. Judge only this text:\n"
                + json.dumps(_brief(content), ensure_ascii=False))}])
        v = next((b.input for b in resp.content if b.type == "tool_use"), None) or {}
    except Exception:  # noqa: BLE001
        log.exception("safety check failed; publishing anyway")
        return
    if v.get("allowed") is False:
        log.warning("safety check blocked %r: %s", content.get("business_name"), v.get("reason"))
        raise Blocked(v.get("reason") or "not allowed")


# ---------------------------------------------------------------- reports and the pause switch
def report(slug: str, reason: str, message: str, ip: str) -> None:
    db.run("INSERT INTO reports (slug, reason, message, ip) VALUES (?, ?, ?, ?)", slug, reason, message[:1000], ip)


def reports(limit: int = 50) -> list[dict]:
    return db.all_("SELECT id, slug, reason, message, received_at FROM reports ORDER BY id DESC LIMIT ?", limit)


def is_paused(slug: str) -> bool:
    try:
        return bool(sitestore.field(slug, "paused"))
    except Exception:  # noqa: BLE001 - no site, nothing paused
        return False


PAUSED_PAGE = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Website paused</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px/1.6 system-ui,sans-serif;background:#FBF7F2;color:#2A1F25;padding:24px}
main{max-width:420px;text-align:center}h1{font-size:22px}a{color:#5B1F4A}</style></head>
<body><main><h1>This website is paused</h1><p>It is being reviewed by the Saheli team.</p>
<p>यह website अभी रोकी गई है।</p><p><a href="https://saheliai.com">saheliai.com</a></p></main></body></html>"""


def set_paused(slug: str, paused: bool) -> None:
    """Admin switch. Paused: the public page is replaced and orders, enquiries and AI orders stop.
    Restored: the website is rendered again from its saved data."""
    from . import editor  # editor imports safety; import here to avoid a cycle
    with sitestore.locked(slug):
        data = sitestore.load(slug)
        if paused:
            data["paused"] = True
            sitestore.save(slug, data)
            sitestore.write_public(slug, "index.html", PAUSED_PAGE)
        else:
            data.pop("paused", None)
            editor._save_and_render(slug, data, check=False)
