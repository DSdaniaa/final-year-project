from pydantic import BaseModel, Field


class NutritionIn(BaseModel):
    exclude_foods: list[str] = Field(default_factory=list, max_length=40)
    target_count: int = Field(default=5, ge=1, le=5)
