"""The four safety locks: shared rule, photo check, check before publishing, report + pause."""
import json
from types import SimpleNamespace

import pytest

from app import catalog, claude, editor, safety, sitestore
from test_reliability import SITE


@pytest.fixture
def slug():
    sitestore.save("safe-site", json.loads(json.dumps(SITE)))
    return "safe-site"


def fake_claude(monkeypatch, *replies):
    """Each Claude call gets the next tool input; the prompts are recorded."""
    seen, queue = [], list(replies)

    class Msgs:
        def create(self, **kw):
            seen.append(kw)
            return SimpleNamespace(content=[SimpleNamespace(type="tool_use", input=queue.pop(0))])
    monkeypatch.setattr(claude, "client", lambda: SimpleNamespace(messages=Msgs()))
    return seen


def test_an_edit_that_fails_the_check_is_not_published(slug, monkeypatch):
    before = sitestore.load(slug)["content"].get("tagline_en")
    fake_claude(monkeypatch, {"summary": "Badal diya", "tagline_en": "Bad stuff"}, {"allowed": False, "reason": "drugs"})
    out = editor.edit(slug, "naam badlo", lang="en")
    assert out == {"ok": False, "blocked": True, "summary": safety.BLOCKED["en"]}
    assert sitestore.load(slug)["content"].get("tagline_en") == before


def test_an_allowed_edit_is_published_and_every_prompt_carries_the_rule(slug, monkeypatch):
    seen = fake_claude(monkeypatch, {"summary": "Badal diya", "tagline_en": "Haathon ki mehndi"}, {"allowed": True})
    assert editor.edit(slug, "naam badlo")["ok"] is True
    assert safety.NOT_ALLOWED in seen[0]["messages"][0]["content"]
    assert sitestore.load(slug)["content"]["tagline_en"] == "Haathon ki mehndi"


def test_if_the_check_itself_fails_the_site_still_publishes(slug, monkeypatch):
    def broken():
        raise RuntimeError("network down")
    monkeypatch.setattr(claude, "client", broken)
    safety.check_site({"business_name": "Meera Mehndi"})  # no exception


def test_unsafe_photos_are_deleted_and_off_topic_ones_are_flagged(monkeypatch, tmp_path):
    monkeypatch.setattr(catalog, "photo_path", lambda pid: tmp_path / pid if pid in ("p1", "p2") else None)
    monkeypatch.setattr(catalog, "_as_block", lambda pid: {"type": "text", "text": pid})
    removed = []
    monkeypatch.setattr(catalog, "remove_photo", removed.append)
    seen = fake_claude(monkeypatch, {"business_guess": "beauty", "items": [
        {"photo_index": 0, "name": "Chocolate cake", "safe": True, "fits_business": False},
        {"photo_index": 1, "name": "x", "safe": False, "fits_business": False}]})
    out = catalog.analyze(["p1", "p2"], "mehndi, Meera Mehndi")
    assert removed == ["p2"] and out["blocked"] == 1
    assert [(i["photo_id"], i["fits_business"]) for i in out["items"]] == [("p1", False)]
    assert "mehndi" in seen[0]["messages"][0]["content"][-1]["text"]


def test_a_paused_site_shows_the_paused_page_and_comes_back_on_restore(slug, monkeypatch):
    fake_claude(monkeypatch)  # restoring must not call Claude
    safety.set_paused(slug, True)
    assert safety.is_paused(slug)
    assert "paused" in (sitestore.folder(slug) / "index.html").read_text()
    safety.set_paused(slug, False)
    assert not safety.is_paused(slug)
    assert "paused" not in (sitestore.folder(slug) / "index.html").read_text().lower()[:400]
