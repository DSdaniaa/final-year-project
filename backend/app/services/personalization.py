"""
Personalization context builder.

Every AI call in SkinVision (ingredient verdicts, scanner suggestions,
herbal remedies, nutrition, chatbot) prepends the same survey-derived
profile so the model sees the user as an individual — never generic.

Usage:
    ctx = get_user_context(user_id)
    if ctx.has_profile:
        prompt = f"{USER_PROFILE_PROMPT}\\n{ctx.as_prompt_block()}\\n\\n{task}"
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Optional

from app.core.supabase_client import get_supabase


@dataclass
class UserContext:
    has_profile: bool
    user_id: str
    age: Optional[int] = None
    gender: Optional[str] = None
    skin_tone: Optional[str] = None       # Fitzpatrick "1".."6"
    skin_type: Optional[str] = None       # dry/oily/combination/normal/sensitive
    sensitivity: Optional[str] = None     # low/medium/high
    concerns: Optional[list[str]] = None
    custom_concerns: Optional[str] = None
    water_intake_liters: Optional[float] = None
    allergies: Optional[str] = None
    medications: Optional[str] = None
    skin_diseases: Optional[str] = None
    current_treatments: Optional[str] = None

    def as_prompt_block(self) -> str:
        """Render this user's profile as a clean block for the LLM."""
        if not self.has_profile:
            return "USER PROFILE: Not yet completed."

        def line(label, value, fallback="not specified"):
            v = value if (value is not None and value != "" and value != []) else fallback
            return f"- {label}: {v}"

        concerns_str = (
            ", ".join(self.concerns) if self.concerns else "none selected"
        )
        if self.custom_concerns:
            concerns_str += f" (also: {self.custom_concerns})"

        skin_tone_label = {
            "1": "Type I — very fair",
            "2": "Type II — fair",
            "3": "Type III — light brown",
            "4": "Type IV — olive",
            "5": "Type V — brown",
            "6": "Type VI — dark brown",
        }.get(self.skin_tone, self.skin_tone or "unspecified")

        return "\n".join([
            "USER PROFILE (use to personalize every response):",
            line("Age", self.age),
            line("Gender", self.gender),
            line("Skin tone (Fitzpatrick)", skin_tone_label),
            line("Skin type", self.skin_type),
            line("Sensitivity", self.sensitivity),
            line("Skin concerns", concerns_str),
            line("Daily water intake (L)", self.water_intake_liters),
            line("Known allergies", self.allergies, fallback="none reported"),
            line("Current medications", self.medications, fallback="none reported"),
            line("Diagnosed skin conditions", self.skin_diseases, fallback="none reported"),
            line("Current treatments", self.current_treatments, fallback="none reported"),
        ])


def get_user_context(user_id: str) -> UserContext:
    """Fetch the user's survey row and return a structured context object."""
    sb = get_supabase()
    try:
        result = (
            sb.table("survey_responses")
            .select("*")
            .eq("user_id", user_id)
            .maybe_single()
            .execute()
        )
        row = result.data
    except Exception as e:
        print(f"[personalization] survey fetch failed: {e}")
        row = None

    if not row:
        return UserContext(has_profile=False, user_id=user_id)

    return UserContext(
        has_profile=True,
        user_id=user_id,
        age=row.get("age"),
        gender=row.get("gender"),
        skin_tone=row.get("skin_tone"),
        skin_type=row.get("skin_type"),
        sensitivity=row.get("sensitivity"),
        concerns=row.get("concerns") or [],
        custom_concerns=row.get("custom_concerns"),
        water_intake_liters=row.get("water_intake_liters"),
        allergies=row.get("allergies"),
        medications=row.get("medications"),
        skin_diseases=row.get("skin_diseases"),
        current_treatments=row.get("current_treatments"),
    )
