export type DisputeStatus = 'open' | 'under_review' | 'resolved';

export type DisputeCategory =
  | 'flag_appeal'
  | 'attribution_dispute'
  | 'scope_clarification';

export type DisputeDecisionType =
  | 'upheld'
  | 'dismissed'
  | 'resolved_with_notes';

export interface DisputeHistoryEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: 'student' | 'instructor';
  action:
    | 'dispute_filed'
    | 'status_changed'
    | 'decision_recorded'
    | 'decision_reconsidered'
    | 'notes_added';
  notes?: string;
  previousStatus?: DisputeStatus;
  newStatus?: DisputeStatus;
  previousDecision?: DisputeDecisionType;
  newDecision?: DisputeDecisionType;
}

export interface InstructorDecision {
  id: string;
  instructorId: string;
  instructorName: string;
  decision: DisputeDecisionType;
  rationale: string;
  decidedAt: string;
}

export interface Dispute {
  id: string;
  projectId: string;
  claimId: string;
  claimTitle: string;
  claimAuthor: string;
  submittedByUserId: string;
  submittedByUserName: string;
  submittedByUserEmail: string;
  createdAt: string;
  category: DisputeCategory;
  explanation: string;
  status: DisputeStatus;
  decision?: InstructorDecision;
  history: DisputeHistoryEntry[]; // Append-only audit trail
  isSampleDispute?: boolean;
}
