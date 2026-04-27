from typing import Literal

from pydantic import BaseModel, Field


class SurveyIn(BaseModel):
    age: int = Field(ge=10, le=120)
    gender: Literal["male", "female", "other"]
    skin_tone: Literal["1", "2", "3", "4", "5", "6"]  # Fitzpatrick
    skin_type: Literal["dry", "oily", "combination", "normal", "sensitive"]
    sensitivity: Literal["low", "medium", "high"]
    concerns: list[str] = Field(default_factory=list)
    custom_concerns: str | None = None
    water_intake_liters: float | None = Field(default=None, ge=0, le=10)
    allergies: str | None = None
    medications: str | None = None
    skin_diseases: str | None = None
    current_treatments: str | None = None


class SurveyOut(SurveyIn):
    success: bool = True
    user_id: str
