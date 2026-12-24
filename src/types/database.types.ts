/**
 * TypeScript Database Definitions matching supabase/migrations/20261026000000_initial_fairness_schema.sql
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ProfileRole = 'student' | 'instructor';
export type ProjectStatus = 'active' | 'archived';
export type ProjectMemberRole = 'owner' | 'member' | 'instructor';
export type TaskStatus = 'Planned' | 'In Progress' | 'Completed';
export type EvidenceType = 'none' | 'file' | 'link';
export type ClaimReviewType = 'acknowledged' | 'flagged';
export type DisputeCategory = 'flag_appeal' | 'attribution_dispute' | 'scope_clarification';
export type DisputeStatus = 'open' | 'under_review' | 'resolved';
export type DisputeDecisionType = 'upheld' | 'dismissed' | 'resolved_with_notes';
export type DisputeHistoryAction =
  | 'dispute_filed'
  | 'status_changed'
  | 'decision_recorded'
  | 'decision_reconsidered'
  | 'notes_added';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          email: string;
          role: ProfileRole;
          course: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          email: string;
          role?: ProfileRole;
          course?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          role?: ProfileRole;
          course?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      projects: {
        Row: {
          id: string;
          name: string;
          course: string;
          description: string;
          status: ProjectStatus;
          invitation_code: string;
          owner_id: string;
          instructor_id: string | null;
          base_hours: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          course: string;
          description?: string;
          status?: ProjectStatus;
          invitation_code: string;
          owner_id: string;
          instructor_id?: string | null;
          base_hours?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          course?: string;
          description?: string;
          status?: ProjectStatus;
          invitation_code?: string;
          owner_id?: string;
          instructor_id?: string | null;
          base_hours?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      project_members: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          role: ProjectMemberRole;
          joined_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          role?: ProjectMemberRole;
          joined_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          role?: ProjectMemberRole;
          joined_at?: string;
        };
      };
      tasks: {
        Row: {
          id: string;
          project_id: string;
          title: string;
          description: string;
          status: TaskStatus;
          assigned_to: string;
          effort_estimate: string;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          description?: string;
          status?: TaskStatus;
          assigned_to?: string;
          effort_estimate?: string;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          title?: string;
          description?: string;
          status?: TaskStatus;
          assigned_to?: string;
          effort_estimate?: string;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      contribution_claims: {
        Row: {
          id: string;
          project_id: string;
          task_id: string | null;
          author_id: string;
          title: string;
          description: string;
          self_reported_hours: number;
          evidence_type: EvidenceType;
          evidence_value: string | null;
          evidence_size: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          task_id?: string | null;
          author_id: string;
          title: string;
          description: string;
          self_reported_hours: number;
          evidence_type?: EvidenceType;
          evidence_value?: string | null;
          evidence_size?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          task_id?: string | null;
          author_id?: string;
          title?: string;
          description?: string;
          self_reported_hours?: number;
          evidence_type?: EvidenceType;
          evidence_value?: string | null;
          evidence_size?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      claim_reviews: {
        Row: {
          id: string;
          claim_id: string;
          reviewer_id: string;
          review_type: ClaimReviewType;
          flag_reason: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          claim_id: string;
          reviewer_id: string;
          review_type: ClaimReviewType;
          flag_reason?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          claim_id?: string;
          reviewer_id?: string;
          review_type?: ClaimReviewType;
          flag_reason?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      disputes: {
        Row: {
          id: string;
          project_id: string;
          claim_id: string;
          submitted_by: string;
          category: DisputeCategory;
          explanation: string;
          status: DisputeStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          claim_id: string;
          submitted_by: string;
          category: DisputeCategory;
          explanation: string;
          status?: DisputeStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          claim_id?: string;
          submitted_by?: string;
          category?: DisputeCategory;
          explanation?: string;
          status?: DisputeStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
      dispute_decisions: {
        Row: {
          id: string;
          dispute_id: string;
          instructor_id: string;
          decision: DisputeDecisionType;
          rationale: string;
          decided_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          dispute_id: string;
          instructor_id: string;
          decision: DisputeDecisionType;
          rationale: string;
          decided_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          dispute_id?: string;
          instructor_id?: string;
          decision?: DisputeDecisionType;
          rationale?: string;
          decided_at?: string;
          updated_at?: string;
        };
      };
      dispute_history: {
        Row: {
          id: string;
          dispute_id: string;
          actor_id: string;
          actor_role: ProfileRole;
          action: DisputeHistoryAction;
          notes: string | null;
          previous_status: DisputeStatus | null;
          new_status: DisputeStatus | null;
          previous_decision: DisputeDecisionType | null;
          new_decision: DisputeDecisionType | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          dispute_id: string;
          actor_id: string;
          actor_role: ProfileRole;
          action: DisputeHistoryAction;
          notes?: string | null;
          previous_status?: DisputeStatus | null;
          new_status?: DisputeStatus | null;
          previous_decision?: DisputeDecisionType | null;
          new_decision?: DisputeDecisionType | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          dispute_id?: string;
          actor_id?: string;
          actor_role?: ProfileRole;
          action?: DisputeHistoryAction;
          notes?: string | null;
          previous_status?: DisputeStatus | null;
          new_status?: DisputeStatus | null;
          previous_decision?: DisputeDecisionType | null;
          new_decision?: DisputeDecisionType | null;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      join_project_by_code: {
        Args: {
          p_invitation_code: string;
        };
        Returns: {
          success: boolean;
          projectId?: string;
          alreadyJoined?: boolean;
          error?: string;
          message?: string;
        };
      };
      delete_user_account: {
        Args: Record<string, never>;
        Returns: {
          success: boolean;
          message?: string;
          error?: string;
        };
      };
      delete_project: {
        Args: {
          p_project_id: string;
        };
        Returns: {
          success: boolean;
          message?: string;
          error?: string;
        };
      };
    };
  };
}
