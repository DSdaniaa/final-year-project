from fastapi import APIRouter, HTTPException, status

from app.core.security import CurrentUserDep
from app.core.supabase_client import get_supabase
from app.schemas.survey import SurveyIn, SurveyOut

router = APIRouter(prefix="/survey")


@router.post("", response_model=SurveyOut)
def submit_survey(payload: SurveyIn, user: CurrentUserDep):
    """
    Persist or update the user's onboarding survey.
    Uses upsert on user_id (one row per user).
    """
    supabase = get_supabase()
    record = {"user_id": user.id, **payload.model_dump()}

    try:
        result = (
            supabase.table("survey_responses")
            .upsert(record, on_conflict="user_id")
            .execute()
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save survey: {e}",
        )

    if not result.data:
        raise HTTPException(status_code=500, detail="Survey insert returned no data.")

    return SurveyOut(success=True, user_id=user.id, **payload.model_dump())


@router.get("/me", response_model=SurveyOut | None)
def get_my_survey(user: CurrentUserDep):
    """Fetch the current user's survey, or null if not yet submitted."""
    supabase = get_supabase()
    result = (
        supabase.table("survey_responses")
        .select("*")
        .eq("user_id", user.id)
        .maybe_single()
        .execute()
    )

    if not result.data:
        return None

    row = result.data
    # Drop fields not in our response schema
    row.pop("id", None)
    row.pop("created_at", None)
    row.pop("updated_at", None)

    return SurveyOut(success=True, **row)
