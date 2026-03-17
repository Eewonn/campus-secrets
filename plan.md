# Campus Secrets - Product, Architecture, and Engineering Plan

## 1. Executive Summary

Campus Secrets is an anonymous, campus-scoped social platform where students post short secrets tied to a specific university in the Philippines. The primary interaction model is a map-first experience: users discover campuses as map dots, open a campus feed, and post or react anonymously.

The product goal is to become the default anonymous social layer for campus culture, with strong safety and trust controls that preserve anonymity while reducing abuse.

This document defines:
- Product strategy and viral mechanics
- End-to-end system architecture
- Data model and API contract
- Trust and safety framework
- Engineering execution roadmap from MVP to scale

## 2. Vision, Mission, and Product Principles

## Vision
Build the most trusted anonymous campus social platform in Southeast Asia.

## Mission
Give students a safe, low-friction way to share authentic campus experiences and discover real sentiment within their university communities.

## Product Principles
- Anonymous by default: no real-name profile requirement.
- Campus-local relevance: every post belongs to one verified campus.
- Safety without surveillance: moderation protects users while minimizing identity collection.
- Fast and addictive: low-latency feeds, short-form posting, lightweight interactions.
- Mobile-first: optimized for phones where students spend most time.

## 3. Core User Segments and Jobs-to-be-Done

## Primary Segments
- Undergraduate students (17-24)
- Graduate students (22-30)
- Student org leaders and campus insiders

## Jobs-to-be-Done
- "I want to vent anonymously without being judged."
- "I want to know what people are really saying about my campus."
- "I want fast social dopamine from posting and reactions without exposing identity."
- "I want to discover what is trending in nearby universities."

## 4. Product Scope

## 4.1 MVP Scope
- Interactive Philippines map with campus dots.
- Campus feed page with latest/top secrets.
- Anonymous posting with short text only (max 280 chars).
- Reactions (for example: upvote, laugh, relatable).
- Lightweight reporting flow (spam, harassment, explicit, self-harm).
- Basic automated moderation + manual review queue.
- Anonymous session identity with device-bound token.
- Rate limits and anti-spam controls.

## 4.2 Phase 2 Scope
- Comment threads (anonymous).
- Campus "hot" ranking algorithm.
- Optional image posts with media moderation.
- Search by campus name.
- Topic tags (relationships, academics, org life, etc.).
- Push notifications for engagement (web push/mobile app).

## 4.3 Phase 3 Scope
- Regional trend feed (city, region, nationwide).
- Campus ambassador tools and moderation tiers.
- Gamified streaks and contribution badges (still anonymous externally).
- Ads/sponsorship layer with strict privacy constraints.
- Creator/community events and seasonal campaigns.

## 5. Viral Growth Design

## Core Viral Loops
1. Read-to-Post Loop
- User opens campus feed, reads emotional/high-relatability content.
- Prompted with "Share yours anonymously".
- Posts and receives reactions.
- Returns for feedback loop.

2. Share Loop
- High-performing secrets get share cards.
- Shared to Messenger/X/IG stories with deep link to campus feed.
- Recipients open campus page and convert to new users.

3. Campus Competition Loop
- Leaderboards: "Most active campuses this week".
- Students invite peers to boost campus rank.

## Activation Triggers
- First secret read within 5 seconds from app open.
- First post creation within first session.
- At least one reaction given in first 2 minutes.

## North Star Metric
Weekly Active Contributors (WAC): unique users who post/comment/react in a week.

## Supporting KPIs
- D1/D7 retention
- Posts per campus per day
- Median time to first reaction
- Report rate per 1,000 posts
- Moderation SLA (% harmful content removed within target time)

## 6. UX and Information Architecture

## Top-Level IA
- `/` Map Home
- `/campus/:slug` Campus Feed
- `/campus/:slug/new` New Secret Composer
- `/policy` Community Guidelines + Privacy
- `/mod` Internal moderation console (staff only)

## Key UX Flows
1. New user onboarding
- Open app -> map auto-centers to Philippines -> search/select campus -> read feed.

2. Anonymous posting
- Tap "Post Secret" -> compose <= 280 chars -> local safety nudge -> submit -> success state + share option.

3. Reporting
- Tap report -> select reason -> optional context -> submit -> immediate hide option for reporter.

## UX Design Guidance
- Prioritize one-thumb mobile usage.
- Keep visual language bold but clean and legible.
- Emphasize fast transitions (< 200ms perceived interactions).
- Use map clustering at low zoom to avoid visual overload.

## 7. Functional Requirements

## Feed and Posting
- Campus-scoped content retrieval with sort modes: latest, top24h, top7d.
- Post creation with profanity and policy checks.
- Soft delete and hard delete pathways.

## Identity and Session
- Generate anonymous session ID on first visit.
- No public profile pages in MVP.
- Store minimal device fingerprint hash only for abuse prevention.

## Moderation
- Multi-stage moderation: pre-submit classifier, post-submit scanning, human review.
- Content quarantine states: visible, limited, hidden, removed.

## Admin and Operations
- Campus management (add/edit campuses and coordinates).
- Moderator queue with filters (severity, campus, age).
- Audit logs for all moderation actions.

## 8. Non-Functional Requirements

- Availability: 99.9% monthly uptime for user-facing API.
- P95 read latency: < 300ms (campus feed endpoint).
- P95 write latency: < 500ms (post submission).
- Security: OWASP ASVS-aligned controls for web app.
- Privacy: collect minimum possible personal data.
- Scalability: support 500k MAU and 10k RPS read burst within 12 months.

## 9. System Architecture

## 9.1 High-Level Architecture
- Web client (Next.js) for map + feed UX.
- API Gateway/BFF for client orchestration and auth/session concerns.
- Core backend service (TypeScript/NestJS or Go) for posts, reactions, campus metadata.
- Moderation service (rules engine + ML classifier adapters).
- Data layer: PostgreSQL (source of truth), Redis (cache/rate-limit), object storage (media).
- Search/indexing (OpenSearch/Meilisearch) for campus and content discovery.
- Event bus (Kafka/Redpanda/SQS+SNS) for async workflows.
- Analytics pipeline to warehouse (BigQuery/Snowflake/ClickHouse).

## 9.2 Suggested Deployment Topology
- CDN + WAF in front of web app and APIs.
- Containerized services on Kubernetes or managed container platform.
- Managed Postgres with read replicas.
- Redis cluster for low-latency counters and feed cache.
- Separate VPC subnets for app, data, and admin access.

## 9.3 Architecture Diagram (Logical)
```mermaid
flowchart LR
  U[User Browser/Mobile Web] --> CDN[CDN + WAF]
  CDN --> WEB[Next.js Frontend]
  WEB --> BFF[API Gateway / BFF]
  BFF --> CORE[Core API Service]
  BFF --> MOD[Moderation Service]
  CORE --> PG[(PostgreSQL)]
  CORE --> REDIS[(Redis)]
  CORE --> BUS[(Event Bus)]
  MOD --> BUS
  BUS --> WORKERS[Async Workers]
  WORKERS --> SEARCH[(Search Index)]
  WORKERS --> WH[(Analytics Warehouse)]
  CORE --> OBJ[(Object Storage)]
  STAFF[Moderators] --> ADMIN[Moderation Console]
  ADMIN --> MOD
```

## 10. Data Model (Initial)

## Core Tables
- `campuses`
  - `id` (uuid)
  - `name`
  - `slug`
  - `latitude`, `longitude`
  - `city`, `region`
  - `status` (active/inactive)

- `anonymous_sessions`
  - `id` (uuid)
  - `session_token_hash`
  - `device_fingerprint_hash` (optional, privacy-scoped)
  - `created_at`, `last_seen_at`
  - `risk_score`

- `secrets`
  - `id` (uuid)
  - `campus_id`
  - `session_id`
  - `content`
  - `status` (visible/limited/hidden/removed)
  - `moderation_state`
  - `created_at`

- `reactions`
  - `id` (uuid)
  - `secret_id`
  - `session_id`
  - `type`
  - `created_at`
  - unique constraint on (`secret_id`, `session_id`, `type`)

- `reports`
  - `id` (uuid)
  - `secret_id`
  - `reporter_session_id`
  - `reason`
  - `details`
  - `created_at`
  - `status`

- `moderation_actions`
  - `id` (uuid)
  - `entity_type`, `entity_id`
  - `action`
  - `actor_id`
  - `notes`
  - `created_at`

## Derived/Cache Structures
- `campus_feed_cache:{campus_id}:{sort}` in Redis.
- Hot score materialized views for ranking jobs.

## 11. API Surface (MVP)

## Public API
- `GET /api/campuses` list campuses with coordinates.
- `GET /api/campuses/:slug/feed?sort=latest|top24h|top7d&cursor=...`
- `POST /api/campuses/:slug/secrets`
- `POST /api/secrets/:id/reactions`
- `POST /api/secrets/:id/report`

## Session API
- `POST /api/sessions/anonymous` create/refresh anonymous session token.

## Admin API (Protected)
- `GET /api/admin/moderation/queue`
- `POST /api/admin/moderation/actions`
- `POST /api/admin/campuses`

## API Standards
- Cursor-based pagination for feeds.
- Idempotency keys on write endpoints.
- Versioning: `/api/v1/...`

## 12. Ranking and Feed Strategy

## Baseline Ranking Formula
`hot_score = (weighted_reactions + freshness_decay + report_penalty + trust_adjustment)`

## Inputs
- Reaction counts by type (different weights).
- Time decay (newer posts boosted, exponential decay).
- Report density penalty.
- Session reputation signal (anti-spam).

## Guardrails
- Hard cap on posts per session per hour/day.
- De-boost duplicate or near-duplicate text.
- Exclude hidden/removed content from ranking.

## 13. Trust, Safety, and Moderation

## 13.1 Safety-by-Design
- Community guidelines clearly visible before first post.
- Real-time warning prompts for high-risk text.
- Block explicit illegal content categories.

## 13.2 Moderation Pipeline
1. Pre-submit checks
- Regex/rule filters
- Toxicity/self-harm/harassment classifier

2. Post-submit async checks
- NLP model rescoring
- Burst abuse detection
- Cluster detection (spam campaigns)

3. Human review
- Priority queue by risk level
- Action templates (remove, shadow-hide, suspend session)

## 13.3 Abuse Prevention
- IP-based and token-based rate limiting.
- Device risk scoring.
- Honey-pot fields + bot detection.
- Progressive friction (captcha only when risk spikes).

## 13.4 Legal and Compliance
- Terms, privacy, and user reporting channels.
- Data retention policy and moderation evidence retention.
- Emergency escalation protocol for imminent harm.
- Compliance review for PH law and campus policy requirements.

## 14. Security and Privacy Architecture

## Privacy Principles
- No real-name requirement.
- No unnecessary PII collection.
- Hash and salt all session tokens and sensitive identifiers.

## Security Controls
- TLS everywhere, HSTS enabled.
- WAF + rate limiting at edge.
- RBAC for internal tools.
- Secrets management via cloud KMS/vault.
- Audit trails for admin actions.
- Regular dependency and container vulnerability scanning.

## 15. Observability and Reliability

## Observability Stack
- Structured logs (JSON) with request IDs.
- Metrics: latency, error rates, queue lag, moderation throughput.
- Traces across API, moderation service, and DB.

## SLOs and Alerting
- API availability: 99.9%.
- Feed endpoint P95 < 300ms.
- Critical moderation queue lag < 5 minutes.
- Pager alerting for SLO burn rates and incident severity.

## Incident Readiness
- Runbooks for API outage, spam attack, moderation backlog.
- On-call rotation and postmortem process.

## 16. Engineering Execution Plan

## Team Composition (Initial)
- 1 Product Manager
- 1 Product Designer
- 1 Tech Lead/Architect
- 2 Full-stack Engineers
- 1 Backend Engineer (platform/moderation)
- 1 QA/Automation Engineer
- 1 Part-time Trust and Safety moderator

## Delivery Cadence
- 2-week sprints
- Weekly product analytics review
- Weekly safety review

## Phase Plan

### Phase 0: Discovery and Foundations
- Finalize PRD and threat model.
- Define campus dataset and geolocation strategy.
- Set up repo, CI/CD, environments, baseline observability.

### Phase 1: MVP Build
- Build map UI + campus feed + anonymous session service.
- Implement posting, reactions, reporting.
- Ship basic moderation and admin queue.
- Internal alpha with seeded campuses.

### Phase 2: Private Beta
- Load/performance optimization.
- Improve ranking and anti-spam heuristics.
- Add analytics dashboard and retention instrumentation.
- Launch in selected universities.

### Phase 3: Public Launch
- Roll out nationwide campus coverage.
- Add comments, search, and better notification loops.
- Introduce growth experiments and referral/share features.

## 17. Delivery Architecture and DevOps

## Environment Strategy
- `dev`, `staging`, `prod` with isolated resources.
- Trunk-based development with feature flags.

## CI/CD Pipeline
- Lint + type checks + unit tests on PR.
- Integration tests on merge.
- Security scans (SAST/dependency/container).
- Blue/green or canary deploy to production.

## Quality Gates
- Minimum 80% coverage for core backend domain logic.
- Contract tests between frontend and API.
- Load tests before major launches.

## 18. Testing Strategy

## Test Pyramid
- Unit tests for services and ranking logic.
- Integration tests for DB/repository and moderation workflows.
- End-to-end tests for map -> campus -> post -> react flow.

## Critical Test Scenarios
- Anonymous session creation and rotation.
- Feed consistency under high write volume.
- Moderation policy edge cases and false positives.
- Abuse/rate-limit bypass attempts.

## 19. Product Analytics Plan

## Event Taxonomy (MVP)
- `map_opened`
- `campus_selected`
- `feed_loaded`
- `secret_created`
- `reaction_added`
- `report_submitted`
- `share_clicked`

## Core Dashboards
- Acquisition and activation funnel
- Campus engagement heatmap
- Content health and moderation performance
- Retention cohorts by campus and user segment

## 20. Monetization Strategy (Post Product-Market Fit)

## Revenue Options
- Campus-local sponsored prompts
- Brand-safe ad placements in feed
- Premium analytics for student orgs (aggregated, non-identifying)

## Monetization Guardrails
- No selling personal identity data.
- Strict ad safety and category restrictions.
- Preserve anonymous core experience.

## 21. Risks and Mitigations

- Risk: Toxic content spikes during growth.
  - Mitigation: aggressive rate limits, classifier tuning, moderator surge playbook.

- Risk: Legal/regulatory incidents.
  - Mitigation: counsel-reviewed policies, escalation SOP, evidence retention policy.

- Risk: Low campus density at launch.
  - Mitigation: phased launch by selected campuses, content seeding, ambassador program.

- Risk: Spam/bot attacks.
  - Mitigation: risk scoring, captcha step-up, anomaly detection jobs.

## 22. Launch Readiness Checklist

- Product
  - Core user flows tested on iOS/Android browsers.
  - Campus database verified for target launch regions.

- Engineering
  - SLO dashboards and alerts active.
  - Backup/restore drills completed.
  - WAF, rate limits, and secret management configured.

- Safety
  - Moderator coverage schedule live.
  - Escalation and emergency response runbook approved.

- Business
  - Pilot campus partnerships confirmed.
  - Marketing launch assets and referral mechanics prepared.

## 23. Immediate Next Actions

1. Finalize MVP PRD and acceptance criteria for map, feed, post, reaction, report.
2. Produce wireframes and clickable prototype for map-first UX.
3. Stand up backend skeleton (auth/session, campuses, secrets APIs).
4. Build moderation v1 policies and establish human review workflow.
5. Instrument analytics events and define baseline KPI dashboard.
6. Recruit 3-5 pilot campuses for closed beta testing.

## 24. Recommended Initial Tech Stack

- Frontend: Next.js + TypeScript + Tailwind + Mapbox GL JS (or Leaflet).
- Backend: NestJS (TypeScript) or Go Fiber for high-throughput APIs.
- Database: PostgreSQL + Redis.
- Queue/Eventing: Kafka/Redpanda or SQS/SNS.
- Search: OpenSearch or Meilisearch.
- Infra: Docker + Kubernetes (or managed container app platform).
- Observability: OpenTelemetry + Prometheus/Grafana + Loki/ELK.
- Analytics: PostHog/Amplitude + warehouse sync.

This plan is intentionally designed for fast MVP delivery with a clean path to scale, while protecting user anonymity and platform trust as first-class constraints.
