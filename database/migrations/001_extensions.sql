-- ─────────────────────────────────────────────────────────────
-- 001 — Extensions
-- Run this FIRST. Enables UUID generation and other helpers.
-- ─────────────────────────────────────────────────────────────

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";
