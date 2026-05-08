from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import (
    health,
    survey,
    scanner,
    ingredients,
    remedies,
    nutrition,
    chatbot,
)

app = FastAPI(
    title=settings.APP_NAME,
    version="0.1.0",
    debug=settings.DEBUG,
    docs_url=f"{settings.API_V1_PREFIX}/docs",
    openapi_url=f"{settings.API_V1_PREFIX}/openapi.json",
)

# Allow:
#   - Desktop (localhost) on port 3030 — local dev
#   - Any device on the same private LAN on port 3030 — phone PWA test
#   - Any *.vercel.app URL (HTTPS) — production frontend deployment
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=(
        r"^("
        # Local dev (HTTP, port 3030)
        r"http://"
        r"(localhost|127\.0\.0\.1|"
        r"192\.168\.\d{1,3}\.\d{1,3}|"
        r"10\.\d{1,3}\.\d{1,3}\.\d{1,3}|"
        r"172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})"
        r":3030"
        r"|"
        # Production (HTTPS, any *.vercel.app deploy)
        r"https://[a-z0-9-]+\.vercel\.app"
        r")$"
    ),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Router registration ─────────────────────────────────────
app.include_router(health.router, prefix=settings.API_V1_PREFIX, tags=["health"])
app.include_router(survey.router, prefix=settings.API_V1_PREFIX, tags=["survey"])
app.include_router(scanner.router, prefix=settings.API_V1_PREFIX, tags=["scanner"])
app.include_router(ingredients.router, prefix=settings.API_V1_PREFIX, tags=["ingredients"])
app.include_router(remedies.router, prefix=settings.API_V1_PREFIX, tags=["remedies"])
app.include_router(nutrition.router, prefix=settings.API_V1_PREFIX, tags=["nutrition"])
app.include_router(chatbot.router, prefix=settings.API_V1_PREFIX, tags=["chatbot"])


@app.get("/")
def root():
    return {
        "app": settings.APP_NAME,
        "version": "0.1.0",
        "docs": f"{settings.API_V1_PREFIX}/docs",
    }
