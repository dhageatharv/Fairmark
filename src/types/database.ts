/**
 * TypeScript types matching the approved database schema.
 *
 * These will be replaced or augmented by Supabase-generated types
 * once the database is connected. For now they serve as the
 * application-level contract.
 */

import type {
  AppRole,
  ProjectRole,
  MembershipStatus,
  ProjectStatus,
  TaskStatus,
  ClaimStatus,
  EvidenceType,
  ReviewDecision,
  DisputeStatus,
  AppealStatus,
} from './enums';

export interface Profile {
  id: string;
  display_name: string;
  app_role: AppRole;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  title: string;
  description: string | null;
  created_by: string;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
}

export interface ProjectMember {
  id: string;
  project_id: string;
  user_id: string;
  project_role: ProjectRole;
  membership_status: MembershipStatus;
  joined_at: string | null;
}

export interface Task {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  assigned_to: string | null;
  effort_estimate: string | null;
  due_date: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ContributionClaim {
  id: string;
  project_id: string;
  task_id: string | null;
  submitted_by: string;
  title: string;
  description: string;
  status: ClaimStatus;
  created_at: string;
  updated_at: string;
}

export interface EvidenceItem {
  id: string;
  claim_id: string;
  uploaded_by: string;
  evidence_type: EvidenceType;
  storage_path: string | null;
  external_url: string | null;
  note: string | null;
  created_at: string;
}

export interface Review {
  id: string;
  claim_id: string;
  reviewer_id: string;
  decision: ReviewDecision;
  reason: string;
  created_at: string;
}

export interface Dispute {
  id: string;
  claim_id: string;
  raised_by: string;
  reason: string;
  status: DisputeStatus;
  resolution_note: string | null;
  resolved_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Appeal {
  id: string;
  claim_id: string;
  submitted_by: string;
  reason: string;
  status: AppealStatus;
  resolution: string | null;
  resolved_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditEvent {
  id: string;
  project_id: string;
  actor_id: string | null;
  event_type: string;
  entity_type: string;
  entity_id: string;
  summary: string;
  created_at: string;
}
