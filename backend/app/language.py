"""Which language Saheli replies in: decided in code, not left to the model's guess.

hi = Hinglish (Hindi in Roman letters), hd = Hindi in Devanagari, en = English.
- She wrote Devanagari -> Hindi (Devanagari if typed; if spoken, the mic always writes Devanagari, so the app's
  preferred Hindi script decides).
- She wrote Roman text with everyday Hindi words -> Hinglish.
- Otherwise (English words, or too short to tell, e.g. "change ui", "ok") -> the language chosen in the app.
"""
import re

DEVANAGARI = re.compile(r"[ऀ-ॿ]")
HINDI_WORDS = re.compile(
    r"\b(hai|hain|hoon|hun|ho|tha|thi|aap|aapka|aapki|aapke|mera|meri|mere|mujhe|hum|humko|kya|kyu|kyun|kaise|nahi|nhi|"
    r"mein|main|mai|karo|kro|kar|kardo|krdo|kijiye|chahiye|chahti|badlo|badal|daam|accha|acha|bahut|bhut|ji|ka|ki|ke|"
    r"ko|se|bhi|ab|toh|to|aur|wala|wali|naya|nayi|sab|kuch|yeh|ye|woh|wo)\b", re.I)

LABEL = {"en": "English", "hd": "Hindi in Devanagari script", "hi": "Hinglish (Hindi in Roman letters)"}


def reply_lang(text: str, app_lang: str = "hi", spoken: bool = False) -> str:
    """The language code for Saheli's reply to `text`."""
    app_lang = app_lang if app_lang in LABEL else "hi"
    text = text or ""
    if DEVANAGARI.search(text):
        if spoken:  # the mic writes Hindi in Devanagari whatever she prefers
            return "hd" if app_lang == "hd" else "hi"
        return "hd"
    if len(HINDI_WORDS.findall(text)) >= 1 and len(text.split()) >= 2 and _hindi_share(text) >= 0.2:
        return "hi"
    return app_lang


def _hindi_share(text: str) -> float:
    words = text.split()
    return len(HINDI_WORDS.findall(text)) / max(1, len(words))


def instruction(text: str, app_lang: str = "hi", spoken: bool = False) -> str:
    """One line for a prompt: the exact language to write in."""
    return f"Write your reply to her in {LABEL[reply_lang(text, app_lang, spoken)]}. This is decided; do not switch."
