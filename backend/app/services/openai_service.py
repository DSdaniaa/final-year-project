"""
Thin wrapper around the OpenAI SDK.

Centralizing the calls means every module — scanner, ingredients,
remedies, nutrition, chatbot — uses the same model, the same retry
behavior, and the same JSON-mode contract.
"""

from __future__ import annotations

import base64
import json
from typing import Any

from openai import OpenAI, OpenAIError

from app.core.config import settings

_client: OpenAI | None = None


def _get_client() -> OpenAI:
    global _client
    if _client is None:
        _client = OpenAI(api_key=settings.OPENAI_API_KEY)
    return _client


def chat_json(
    system: str,
    user: str,
    *,
    image_bytes: bytes | None = None,
    image_mime: str = "image/jpeg",
    model: str | None = None,
    temperature: float = 0.4,
    max_tokens: int = 900,
) -> dict[str, Any]:
    """
    Send a single chat completion that MUST return JSON.

    If `image_bytes` is provided, the user message is sent as a multimodal
    content array (vision input). Otherwise it's sent as plain text.

    Returns the parsed JSON object (already `json.loads`'d).
    """
    client = _get_client()
    chosen_model = model or settings.OPENAI_MODEL

    if image_bytes is not None:
        b64 = base64.b64encode(image_bytes).decode("ascii")
        user_content: list[dict] = [
            {"type": "text", "text": user},
            {
                "type": "image_url",
                "image_url": {
                    "url": f"data:{image_mime};base64,{b64}",
                    # 'high' is required for small label text to stay readable.
                    # We resize images upstream (image_utils.prepare_for_vision)
                    # so latency and cost stay low.
                    "detail": "high",
                },
            },
        ]
    else:
        user_content = user

    try:
        completion = client.chat.completions.create(
            model=chosen_model,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user_content},
            ],
            response_format={"type": "json_object"},
            temperature=temperature,
            max_tokens=max_tokens,
        )
    except OpenAIError as e:
        raise RuntimeError(f"OpenAI request failed: {e}") from e

    raw = completion.choices[0].message.content or "{}"
    try:
        return json.loads(raw)
    except json.JSONDecodeError as e:
        raise RuntimeError(f"Model did not return valid JSON: {e}\nRaw: {raw[:200]}")


def chat_json_messages(
    messages: list[dict],
    *,
    model: str | None = None,
    temperature: float = 0.4,
    max_tokens: int = 700,
) -> dict[str, Any]:
    """
    Multi-turn chat completion that MUST return JSON.

    Used by the chatbot router so prior turns stay in the model's
    context window (continuity, no repeated greetings, references
    to earlier messages, etc).
    """
    client = _get_client()
    chosen_model = model or settings.OPENAI_MODEL

    try:
        completion = client.chat.completions.create(
            model=chosen_model,
            messages=messages,
            response_format={"type": "json_object"},
            temperature=temperature,
            max_tokens=max_tokens,
        )
    except OpenAIError as e:
        raise RuntimeError(f"OpenAI request failed: {e}") from e

    raw = completion.choices[0].message.content or "{}"
    try:
        return json.loads(raw)
    except json.JSONDecodeError as e:
        raise RuntimeError(f"Model did not return valid JSON: {e}\nRaw: {raw[:200]}")
