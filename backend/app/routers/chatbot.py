from fastapi import APIRouter, HTTPException

from app.core.security import CurrentUserDep
from app.core.supabase_client import get_supabase
from app.prompts.chatbot import build_system_prompt
from app.schemas.chat import ChatIn, ChatOut
from app.services.openai_service import chat_json_messages
from app.services.personalization import get_user_context

router = APIRouter(prefix="/chat")

# Last N messages we replay back to the model so it has conversation context.
HISTORY_TURNS = 8

VALID_REDIRECTS = {"scanner", "ingredients", "remedies", "nutrition"}


def _load_recent_history(user_id: str, limit: int = HISTORY_TURNS) -> list[dict]:
    """Return prior messages oldest-first, formatted for OpenAI."""
    sb = get_supabase()
    try:
        result = (
            sb.table("chatbot_history")
            .select("role, message")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .limit(limit)
            .execute()
        )
    except Exception as e:
        print(f"[chat] history fetch failed: {e}")
        return []

    rows = result.data or []
    rows.reverse()  # oldest first
    return [{"role": r["role"], "content": r["message"]} for r in rows]


def _persist(user_id: str, role: str, message: str,
             was_redirected: bool = False, redirect_to: str | None = None) -> None:
    sb = get_supabase()
    try:
        sb.table("chatbot_history").insert({
            "user_id": user_id,
            "role": role,
            "message": message[:4000],
            "was_redirected": was_redirected,
            "redirect_to": redirect_to,
        }).execute()
    except Exception as e:
        print(f"[chat] persist failed: {e}")


def _normalize(raw: dict) -> dict:
    reply = str(raw.get("reply", "")).strip() or "I'm here to help with skincare."
    was_redirected = bool(raw.get("was_redirected", False))
    redirect_to = raw.get("redirect_to")
    if redirect_to not in VALID_REDIRECTS:
        redirect_to = None
        was_redirected = False
    return {
        "reply": reply[:1500],
        "was_redirected": was_redirected,
        "redirect_to": redirect_to,
    }


@router.post("/message", response_model=ChatOut)
def chat_message(payload: ChatIn, user: CurrentUserDep):
    """
    Send a user message → guarded skincare-only reply.

    Pipeline:
      1. Load user profile + last N turns of history.
      2. Build system prompt with personalization context.
      3. Call OpenAI with full message thread → JSON response.
      4. Persist user msg + assistant msg to chatbot_history.
      5. Return reply + redirect info to client.
    """
    text = (payload.message or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    ctx = get_user_context(user.id)
    system_prompt = build_system_prompt(ctx.as_prompt_block())

    history = _load_recent_history(user.id)

    messages = [{"role": "system", "content": system_prompt}]
    messages.extend(history)
    messages.append({"role": "user", "content": text})

    try:
        raw = chat_json_messages(
            messages,
            temperature=0.4,
            max_tokens=600,
        )
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))

    norm = _normalize(raw)

    # Persist user → assistant in order so history reads correctly later.
    _persist(user.id, "user", text)
    _persist(
        user.id, "assistant", norm["reply"],
        was_redirected=norm["was_redirected"],
        redirect_to=norm["redirect_to"],
    )

    return ChatOut(**norm)


@router.get("/history")
def chat_history(user: CurrentUserDep, limit: int = 50):
    """Return the user's chat transcript, oldest-first."""
    sb = get_supabase()
    try:
        result = (
            sb.table("chatbot_history")
            .select("id, role, message, was_redirected, redirect_to, created_at")
            .eq("user_id", user.id)
            .order("created_at", desc=True)
            .limit(min(max(limit, 1), 200))
            .execute()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"History fetch failed: {e}")

    rows = result.data or []
    rows.reverse()  # oldest first for chronological display
    return {"success": True, "data": rows}


@router.delete("/history")
def clear_history(user: CurrentUserDep):
    """Wipe the user's chat history (privacy / reset action)."""
    sb = get_supabase()
    try:
        sb.table("chatbot_history").delete().eq("user_id", user.id).execute()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Clear failed: {e}")
    return {"success": True}
