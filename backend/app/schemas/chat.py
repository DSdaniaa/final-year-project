from typing import Literal

from pydantic import BaseModel


class ChatIn(BaseModel):
    message: str


class ChatOut(BaseModel):
    reply: str
    was_redirected: bool = False
    redirect_to: Literal["scanner", "ingredients", "remedies", "nutrition"] | None = None
