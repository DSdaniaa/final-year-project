from typing import Literal

from pydantic import BaseModel


class IngredientItem(BaseModel):
    name: str
    concern_for_user: bool = False
    note: str | None = None


class IngredientAnalysis(BaseModel):
    ingredients: list[IngredientItem]
    suitability_score: int
    verdict: Literal["safe", "caution", "avoid"]
    reasoning: str
