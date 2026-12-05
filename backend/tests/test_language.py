"""Saheli's reply language is decided in code (app/language.py), not guessed by the model."""
from app.language import reply_lang


def test_english_app_and_english_words_reply_in_english():
    assert reply_lang("change ui", "en") == "en"
    assert reply_lang("Make bridal mehendi 4500", "en") == "en"


def test_short_or_unclear_messages_follow_the_app_language():
    assert reply_lang("change ui", "hi") == "hi"
    assert reply_lang("ok", "hd") == "hd"
    assert reply_lang("Priya", "en") == "en"


def test_hinglish_words_get_hinglish_even_in_english_mode():
    assert reply_lang("mujhe design badalna hai", "en") == "hi"
    assert reply_lang("bridal ka daam 4500 kar do", "en") == "hi"


def test_typed_devanagari_gets_devanagari_but_spoken_follows_the_preferred_script():
    assert reply_lang("मेरी बेकरी है", "hi") == "hd"
    assert reply_lang("मेरी बेकरी है", "hi", spoken=True) == "hi"
    assert reply_lang("मेरी बेकरी है", "hd", spoken=True) == "hd"
