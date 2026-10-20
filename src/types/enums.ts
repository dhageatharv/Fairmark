/**
 * Enums matching the approved database schema.
 * Keep in sync with SQL migration enum types.
 */

/** Global application role (profiles.app_role) */
export enum AppRole {
  Student = 'student',
  Teacher = 'teacher',
}

/** Per-project role (project_members.project_role) */
export enum ProjectRole {
  Owner = 'owner',
  Member = 'member',
  Reviewer = 'reviewer',
}

/** Project membership status */
export enum MembershipStatus {
  Invited = 'invited',
  Active = 'active',
  Removed = 'removed',
}

/** Project status */
export enum ProjectStatus {
  Draft = 'draft',
  Active = 'active',
  Review = 'review',
  Closed = 'closed',
}

/** Task status */
export enum TaskStatus {
  Planned = 'planned',
  InProgress = 'in_progress',
  Completed = 'completed',
}

/** Contribution claim status */
export enum ClaimStatus {
  Submitted = 'submitted',
  NeedsInfo = 'needs_info',
  Disputed = 'disputed',
  Verified = 'verified',
  NotVerified = 'not_verified',
}

/** Evidence type */
export enum EvidenceType {
  File = 'file',
  Url = 'url',
  TextNote = 'text_note',
}

/** Review decision (no 'dispute' — disputes are a separate entity) */
export enum ReviewDecision {
  Verify = 'verify',
  NeedsInfo = 'needs_info',
  NotVerified = 'not_verified',
}

/** Dispute status */
export enum DisputeStatus {
  Open = 'open',
  Resolved = 'resolved',
}

/** Appeal status */
export enum AppealStatus {
  Open = 'open',
  UnderReview = 'under_review',
  Resolved = 'resolved',
  Withdrawn = 'withdrawn',
}
