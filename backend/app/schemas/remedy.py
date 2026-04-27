from pydantic import BaseModel, Field


class RemediesIn(BaseModel):
    ingredients: list[str] = Field(min_length=1, max_length=20)
    # Titles already shown to the user — we ask the model NOT to repeat them
    exclude_titles: list[str] = Field(default_factory=list, max_length=30)
    target_count: int = Field(default=5, ge=1, le=5)
