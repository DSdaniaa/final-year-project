@echo off
REM ────────────────────────────────────────────────────────
REM Start the SkinVision backend bound to all network
REM interfaces so phones on the same Wi-Fi can reach it.
REM ────────────────────────────────────────────────────────

cd /d "%~dp0"
call .venv\Scripts\activate.bat
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
