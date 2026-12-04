import re
from typing import Dict, List, Tuple
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Controlled automotive vocabulary (Section 03A)
# Prevents treating every semantically similar phrase as the same technical fault
# while normalizing multilingual/colloquial wording into structured tags.
SYMPTOM_LEXICON: Dict[str, Dict] = {
    "INFOTAINMENT_DISPLAY_FREEZE": {
        "subsystem": "Infotainment & HMI",
        "label": "Display freeze / spontaneous restart",
        "keywords": [
            "freeze", "froze", "frozen", "hang", "hung", "stuck", "unresponsive",
            "reboot", "restart", "restarted", "blank screen", "black screen",
            "screen off", "touch not working", "touchscreen", "infotainment",
            "head unit", "carplay", "android auto", "display", "atak", "band ho",
            "hang ho", "screen jam", "bootloop", "lagging", "crash",
        ],
        "anchor_text": (
            "infotainment screen freeze unresponsive touch display restart reboot "
            "head unit blank black screen hang carplay android auto"
        ),
    },
    "REVERSE_CAMERA_BLACKOUT": {
        "subsystem": "ADAS & Vision",
        "label": "Reverse camera blackout / delayed feed",
        "keywords": [
            "reverse camera", "rear camera", "backup camera", "camera black",
            "no video", "no signal", "reverse gear", "camera delay", "camera lag",
            "parking camera", "camera blank", "peeche wala camera", "camera nahi",
            "guideline", "flicker",
        ],
        "anchor_text": (
            "reverse rear backup parking camera blackout blank screen no signal "
            "delayed feed when shifting into reverse gear"
        ),
    },
    "LOW_SPEED_TRANSMISSION_SHUDDER": {
        "subsystem": "Powertrain & Transmission",
        "label": "Low-speed transmission shudder / jerk",
        "keywords": [
            "shudder", "jerk", "jerking", "judder", "vibration", "hesitation",
            "amt", "dct", "gear shift", "crawl", "bumper to bumper", "traffic",
            "jhatka", "gear atak", "clutch slip", "lurch", "rpm flare",
        ],
        "anchor_text": (
            "low speed transmission shudder judder jerk hesitation crawl traffic "
            "gear shift amt dct lurch vibration"
        ),
    },
    "HVAC_IDLE_COOLING_DROP": {
        "subsystem": "HVAC & Thermal",
        "label": "Cabin AC cooling drop at idle",
        "keywords": [
            "ac", "a/c", "cooling", "warm air", "hot air", "compressor",
            "idle", "traffic signal", "thanda", "thandi hawa", "ac band",
            "blower", "climate control", "hvac", "cooling drop",
        ],
        "anchor_text": (
            "cabin air conditioning hvac cooling drop blowing warm air at idle "
            "compressor cut off traffic stop"
        ),
    },
}

CONDITION_PATTERNS = {
    "Long drive / thermal soak": ["long drive", "highway", "after 1 hour", "after 45", "continuous", "lambey", "lambi drive", "hot weather", "summer", "afternoon"],
    "Reverse gear engagement": ["reverse", "backing", "parking", "r gear", "peeche"],
    "Stop-and-go traffic / idle": ["traffic", "idle", "bumper", "signal", "crawl", "slow speed", "jam"],
    "Phone projection active": ["carplay", "android auto", "bluetooth", "usb", "navigation", "maps"],
    "Cold start / ignition": ["morning", "cold start", "ignition", "start karte", "starting"],
}

SEVERITY_PATTERNS = {
    "High (Safety / Distraction)": ["while driving", "highway", "sudden", "blind", "no rear view", "jerk", "stall"],
    "Medium (Functional loss)": ["unusable", "restart", "reboot", "not working", "failed", "blank", "band ho"],
    "Low (Intermittent annoyance)": ["sometimes", "occasionally", "lag", "slow", "flicker", "thoda"],
}

REPAIR_ACTION_PATTERNS = {
    "Software reflash / update": ["reflash", "software update", "firmware", "reset", "calibration"],
    "Module / part replacement": ["replaced", "replacement", "changed", "new unit", "module swap"],
    "No Trouble Found (NTF)": ["no trouble found", "ntf", "could not reproduce", "cannot duplicate", "cleared"],
    "Pending diagnosis": ["pending", "scheduled", "customer waiting", "escalated"],
}

HINGLISH_MARKERS = [
    "hai", "ho", "gaya", "gayi", "nahi", "kar", "karte", "time", "gaadi",
    "peeche", "thanda", "jhatka", "awaz", "band", "atak", "chalate", "jab",
]


def detect_language(text: str) -> str:
    lower = text.lower()
    tokens = set(re.findall(r"[a-z]+", lower))
    hinglish_hits = sum(1 for m in HINGLISH_MARKERS if m in tokens)
    if hinglish_hits >= 2:
        return "hi-en (Hinglish)"
    if any(ord(c) > 127 for c in text):
        return "multilingual"
    return "en"


def extract_entities(text: str) -> Dict:
    lower = text.lower()

    conditions = [
        label for label, kws in CONDITION_PATTERNS.items()
        if any(kw in lower for kw in kws)
    ]
    if not conditions:
        conditions = ["General driving"]

    severity = "Low (Intermittent annoyance)"
    for label, kws in SEVERITY_PATTERNS.items():
        if any(kw in lower for kw in kws):
            severity = label
            break

    repair_actions = [
        label for label, kws in REPAIR_ACTION_PATTERNS.items()
        if any(kw in lower for kw in kws)
    ]

    # Keyword-only hit check (to demonstrate why keyword search misses varied phrasing)
    exact_keyword_hit = any(k in lower for k in ["infotainment freeze", "display freeze", "camera blackout", "transmission shudder"])

    return {
        "conditions": conditions,
        "severity": severity,
        "repair_actions": repair_actions or ["Unrecorded"],
        "exact_keyword_hit": exact_keyword_hit,
    }


class SymptomNormalizer:
    """Combines controlled automotive vocabulary with TF-IDF semantic similarity."""

    def __init__(self):
        self.corpus_texts: List[str] = []
        self.corpus_ids: List[str] = []
        self.corpus_symptoms: List[str] = []
        self.word_vectorizer = TfidfVectorizer(ngram_range=(1, 2), lowercase=True)
        self.char_vectorizer = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), lowercase=True)
        self._fitted = False

    def fit(self, records: List[Tuple[str, str, str]]):
        """records: list of (record_id, raw_text, normalised_symptom)"""
        self.corpus_ids = [r[0] for r in records]
        self.corpus_texts = [r[1] for r in records]
        self.corpus_symptoms = [r[2] for r in records]

        # Include controlled anchors so TF-IDF knows domain vocabulary
        all_texts = self.corpus_texts + [v["anchor_text"] for v in SYMPTOM_LEXICON.values()]
        self.word_vectorizer.fit(all_texts)
        self.char_vectorizer.fit(all_texts)
        self._fitted = True

    def classify_and_extract(self, text: str) -> Dict:
        lower = text.lower()
        language = detect_language(text)
        entities = extract_entities(text)

        # 1. Lexicon score
        lex_scores: Dict[str, float] = {}
        matched_phrases: Dict[str, List[str]] = {}
        for sym_code, meta in SYMPTOM_LEXICON.items():
            hits = [kw for kw in meta["keywords"] if kw in lower]
            matched_phrases[sym_code] = hits
            lex_scores[sym_code] = min(1.0, len(hits) * 0.28)

        # 2. Semantic TF-IDF similarity against anchors & corpus
        sem_scores: Dict[str, float] = {k: 0.0 for k in SYMPTOM_LEXICON}
        nearest_records: List[Dict] = []

        if self._fitted and len(self.corpus_texts) > 0:
            q_word = self.word_vectorizer.transform([text])
            q_char = self.char_vectorizer.transform([text])

            c_word = self.word_vectorizer.transform(self.corpus_texts)
            c_char = self.char_vectorizer.transform(self.corpus_texts)

            sims = 0.65 * cosine_similarity(q_word, c_word)[0] + 0.35 * cosine_similarity(q_char, c_char)[0]

            # Aggregate top-3 similarity per symptom class
            for sym_code in SYMPTOM_LEXICON:
                idxs = [i for i, s in enumerate(self.corpus_symptoms) if s == sym_code]
                if idxs:
                    top_sims = sorted([float(sims[i]) for i in idxs], reverse=True)[:3]
                    sem_scores[sym_code] = float(np.mean(top_sims))

            # Nearest 5 records for explainability
            top_indices = np.argsort(sims)[::-1][:5]
            for idx in top_indices:
                nearest_records.append({
                    "record_id": self.corpus_ids[idx],
                    "raw_text": self.corpus_texts[idx],
                    "normalised_symptom": self.corpus_symptoms[idx],
                    "similarity": round(float(sims[idx]), 3),
                })

        # Combined score
        combined: Dict[str, float] = {}
        for sym_code in SYMPTOM_LEXICON:
            combined[sym_code] = round(0.55 * lex_scores[sym_code] + 0.45 * sem_scores[sym_code], 3)

        best_sym = max(combined, key=combined.get)
        best_score = combined[best_sym]
        meta = SYMPTOM_LEXICON[best_sym]

        return {
            "language": language,
            "normalised_symptom": best_sym,
            "symptom_label": meta["label"],
            "subsystem": meta["subsystem"],
            "confidence": round(min(0.98, max(0.35, best_score + 0.22)), 3),
            "matched_phrases": matched_phrases[best_sym],
            "entities": entities,
            "class_scores": combined,
            "nearest_records": nearest_records,
        }
