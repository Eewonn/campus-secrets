export type CampusStatus = "active" | "inactive";
export type SecretStatus = "visible" | "limited" | "hidden" | "removed";
export type ModerationState = "pending" | "approved" | "flagged" | "reviewed";
export type ReactionType = "upvote" | "laugh" | "relatable" | "heart";
export type ReportReason = "spam" | "harassment" | "explicit" | "self_harm" | "other";
export type ReportStatus = "pending" | "reviewed" | "dismissed";

export interface Campus {
  id: string;
  name: string;
  slug: string;
  latitude: number;
  longitude: number;
  city: string;
  region: string;
  status: CampusStatus;
  created_at?: string;
  secret_count?: number;
}

export interface AnonymousSession {
  id: string;
  session_token_hash: string;
  device_fingerprint_hash?: string;
  created_at: string;
  last_seen_at: string;
  risk_score: number;
}

export interface Secret {
  id: string;
  campus_id: string;
  session_id: string;
  content: string;
  status: SecretStatus;
  moderation_state: ModerationState;
  created_at: string;
  hot_score?: number;
  reaction_counts?: Record<ReactionType, number>;
  report_count?: number;
  campus?: Campus;
}

export interface Reaction {
  id: string;
  secret_id: string;
  session_id: string;
  type: ReactionType;
  created_at: string;
}

export interface Report {
  id: string;
  secret_id: string;
  reporter_session_id: string;
  reason: ReportReason;
  details?: string;
  created_at: string;
  status: ReportStatus;
}

export interface ModerationAction {
  id: string;
  entity_type: "secret" | "session";
  entity_id: string;
  action: string;
  actor_id: string;
  notes?: string;
  created_at: string;
}

export type FeedSort = "latest" | "top24h" | "top7d";

export interface FeedResponse {
  secrets: Secret[];
  next_cursor?: string;
  has_more: boolean;
}
