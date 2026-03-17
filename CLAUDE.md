# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Campus Secrets is an anonymous, campus-scoped social platform for Philippine university students. The primary UX is map-first: users discover campuses as map dots → open a campus feed → post anonymously (≤280 chars). See `plan.md` for full product and architecture spec.

## Tech Stack

Follows the standard personal project stack with map-specific additions:

- **Framework**: Next.js (App Router) + TypeScript
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss` plugin)
- **UI**: Radix UI + `lucide-react` + `clsx` + `tailwind-merge`
- **Backend/Auth**: Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
- **Maps**: Mapbox GL JS (preferred) or Leaflet
- **Package manager**: `npm`

## Common Commands

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run lint     # Lint
```

## Routes

```
/                     → Map Home (campus dots on Philippines map)
/campus/:slug         → Campus Feed (latest/top24h/top7d sort)
/campus/:slug/new     → New Secret Composer
/policy               → Community Guidelines + Privacy
/mod                  → Moderation Console (staff only)
```

## API Surface

All endpoints versioned under `/api/v1/`. Cursor-based pagination on feeds.

**Public:**
- `GET /api/v1/campuses` — list campuses with lat/lng
- `GET /api/v1/campuses/:slug/feed?sort=latest|top24h|top7d&cursor=...`
- `POST /api/v1/campuses/:slug/secrets`
- `POST /api/v1/secrets/:id/reactions`
- `POST /api/v1/secrets/:id/report`
- `POST /api/v1/sessions/anonymous` — create/refresh anonymous session token

**Admin (protected):**
- `GET /api/v1/admin/moderation/queue`
- `POST /api/v1/admin/moderation/actions`
- `POST /api/v1/admin/campuses`

## Core Data Model

Key tables in Supabase/PostgreSQL:

- `campuses` — id, name, slug, latitude, longitude, city, region, status
- `anonymous_sessions` — id, session_token_hash, device_fingerprint_hash, risk_score
- `secrets` — id, campus_id, session_id, content, status (visible/limited/hidden/removed), moderation_state
- `reactions` — id, secret_id, session_id, type; unique on (secret_id, session_id, type)
- `reports` — id, secret_id, reporter_session_id, reason, status
- `moderation_actions` — id, entity_type, entity_id, action, actor_id

Redis is used for feed cache (`campus_feed_cache:{campus_id}:{sort}`) and rate limiting.

## Key Architectural Decisions

- **Anonymous identity**: session tokens are device-bound and hashed; no real names or profiles
- **Feed ranking**: hot score = weighted reactions + freshness decay − report penalty ± trust adjustment; materialized views for top24h/top7d
- **Moderation pipeline**: pre-submit regex/classifier → post-submit async NLP rescore → human review queue with priority by risk level
- **Content states**: visible → limited → hidden → removed (soft delete before hard delete)
- **Rate limiting**: IP-based and token-based; captcha step-up only when risk score spikes

## Privacy Constraints

Collect minimum PII. Hash and salt all session tokens. No selling identity data. Device fingerprint stored as hash only for abuse prevention.
