import { supabase } from '../../../lib/supabase';
import type {
  Dispute,
  DisputeCategory,
  DisputeStatus,
  DisputeDecisionType,
  InstructorDecision,
  DisputeHistoryEntry,
} from '../models/dispute';
import type { Database } from '../../../types/database.types';

type DisputeRow = Database['public']['Tables']['disputes']['Row'];
type DecisionRow = Database['public']['Tables']['dispute_decisions']['Row'];
type HistoryRow = Database['public']['Tables']['dispute_history']['Row'];
type ProfileRow = Database['public']['Tables']['profiles']['Row'];
type ClaimRow = Database['public']['Tables']['contribution_claims']['Row'];

export function formatDisputeDate(timestamp?: string | null): string {
  if (!timestamp) return 'Just now';
  try {
    const d = new Date(timestamp);
    if (isNaN(d.getTime())) return 'Recently';
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recently';
  }
}

export const disputeService = {
  /**
   * Fetches all disputes for a project, including decisions and permanent audit history.
   */
  async fetchDisputesByProject(projectId: string): Promise<Dispute[]> {
    if (!projectId) return [];

    // 1. Fetch disputes
    const { data: disputeRows, error: dispError } = await supabase
      .from('disputes')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });

    if (dispError) {
      throw new Error(`Failed to load disputes: ${dispError.message}`);
    }

    if (!disputeRows || disputeRows.length === 0) {
      return [];
    }

    const disputeIds = disputeRows.map((d) => d.id);
    const claimIds = Array.from(new Set(disputeRows.map((d) => d.claim_id)));
    const submitterIds = Array.from(new Set(disputeRows.map((d) => d.submitted_by)));

    // 2. Fetch related claims for titles & author IDs
    const { data: claimRows, error: claimError } = await supabase
      .from('contribution_claims')
      .select('id, title, author_id')
      .in('id', claimIds);

    if (claimError) {
      throw new Error(`Failed to load disputed claims: ${claimError.message}`);
    }

    const claimMap = new Map<string, ClaimRow>();
    const claimAuthorIds: string[] = [];
    (claimRows || []).forEach((c) => {
      claimMap.set(c.id, c as ClaimRow);
      if (c.author_id) claimAuthorIds.push(c.author_id);
    });

    // 3. Fetch dispute decisions
    const { data: decisionRows, error: decError } = await supabase
      .from('dispute_decisions')
      .select('*')
      .in('dispute_id', disputeIds);

    if (decError) {
      throw new Error(`Failed to load dispute decisions: ${decError.message}`);
    }

    const decisionMap = new Map<string, DecisionRow>();
    const instructorIds: string[] = [];
    (decisionRows || []).forEach((d) => {
      decisionMap.set(d.dispute_id, d as DecisionRow);
      if (d.instructor_id) instructorIds.push(d.instructor_id);
    });

    // 4. Fetch dispute audit history
    const { data: historyRows, error: histError } = await supabase
      .from('dispute_history')
      .select('*')
      .in('dispute_id', disputeIds)
      .order('created_at', { ascending: true });

    if (histError) {
      throw new Error(`Failed to load dispute audit history: ${histError.message}`);
    }

    const historyByDispute = new Map<string, HistoryRow[]>();
    const historyActorIds: string[] = [];
    (historyRows || []).forEach((h) => {
      const existing = historyByDispute.get(h.dispute_id) || [];
      existing.push(h as HistoryRow);
      historyByDispute.set(h.dispute_id, existing);
      if (h.actor_id) historyActorIds.push(h.actor_id);
    });

    // 5. Fetch all referenced profiles (submitters, claim authors, instructors, history actors)
    const allProfileIds = Array.from(
      new Set([
        ...submitterIds,
        ...claimAuthorIds,
        ...instructorIds,
        ...historyActorIds,
      ])
    );

    const { data: profileRows, error: profError } = await supabase
      .from('profiles')
      .select('id, name, email, role')
      .in('id', allProfileIds);

    if (profError) {
      throw new Error(`Failed to load dispute user profiles: ${profError.message}`);
    }

    const profileMap = new Map<string, ProfileRow>();
    (profileRows || []).forEach((p) => profileMap.set(p.id, p as ProfileRow));

    // 6. Map each dispute row into frontend model
    return disputeRows.map((dRow) => {
      const submitter = profileMap.get(dRow.submitted_by);
      const claim = claimMap.get(dRow.claim_id);
      const claimAuthorProf = claim ? profileMap.get(claim.author_id) : undefined;

      const decRow = decisionMap.get(dRow.id);
      let decision: InstructorDecision | undefined = undefined;
      if (decRow) {
        const instProf = profileMap.get(decRow.instructor_id);
        decision = {
          id: decRow.id,
          instructorId: decRow.instructor_id,
          instructorName: instProf?.name || 'Assigned Instructor',
          decision: decRow.decision as DisputeDecisionType,
          rationale: decRow.rationale,
          decidedAt: formatDisputeDate(decRow.decided_at),
        };
      }

      const hRows = historyByDispute.get(dRow.id) || [];
      const history: DisputeHistoryEntry[] = hRows.map((h) => {
        const actorProf = profileMap.get(h.actor_id);
        return {
          id: h.id,
          timestamp: formatDisputeDate(h.created_at),
          actorId: h.actor_id,
          actorName: actorProf?.name || 'System / User',
          actorRole: h.actor_role as 'student' | 'instructor',
          action: h.action as DisputeHistoryEntry['action'],
          notes: h.notes || undefined,
          previousStatus: (h.previous_status as DisputeStatus) || undefined,
          newStatus: (h.new_status as DisputeStatus) || undefined,
          previousDecision: (h.previous_decision as DisputeDecisionType) || undefined,
          newDecision: (h.new_decision as DisputeDecisionType) || undefined,
        };
      });

      return {
        id: dRow.id,
        projectId: dRow.project_id,
        claimId: dRow.claim_id,
        claimTitle: claim?.title || 'Contested Contribution Claim',
        claimAuthor: claimAuthorProf?.name || 'Team Member',
        submittedByUserId: dRow.submitted_by,
        submittedByUserName: submitter?.name || 'Student Submitter',
        submittedByUserEmail: submitter?.email || '',
        createdAt: formatDisputeDate(dRow.created_at),
        category: dRow.category as DisputeCategory,
        explanation: dRow.explanation,
        status: dRow.status as DisputeStatus,
        decision,
        history,
        isSampleDispute: false,
      };
    });
  },

  /**
   * Files a student dispute / appeal in Supabase.
   * Automated audit trail trigger `trg_log_dispute_filed` logs the initial event.
   */
  async createDispute(
    projectId: string,
    data: {
      claimId: string;
      category: DisputeCategory;
      explanation: string;
      submittedBy: string;
    }
  ): Promise<DisputeRow> {
    const trimmedExplanation = data.explanation.trim();
    if (trimmedExplanation.length < 10) {
      throw new Error('A detailed explanation of at least 10 characters is required.');
    }

    const { data: inserted, error } = await supabase
      .from('disputes')
      .insert({
        project_id: projectId,
        claim_id: data.claimId,
        submitted_by: data.submittedBy,
        category: data.category,
        explanation: trimmedExplanation,
        status: 'open',
      })
      .select()
      .single();

    if (error) {
      if (
        error.message.includes('idx_disputes_unique_active') ||
        error.message.includes('duplicate key')
      ) {
        throw new Error(
          'An active dispute for this claim and category is already pending review.'
        );
      }
      throw new Error(`Failed to submit dispute: ${error.message}`);
    }

    return inserted;
  },

  /**
   * Updates dispute status (Instructor only).
   */
  async updateDisputeStatus(
    disputeId: string,
    newStatus: DisputeStatus
  ): Promise<void> {
    const { error } = await supabase
      .from('disputes')
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', disputeId);

    if (error) {
      throw new Error(`Failed to update dispute status: ${error.message}`);
    }
  },

  /**
   * Records an official instructor decision and written rationale.
   * Automated audit trigger logs `decision_recorded` and updates dispute status to 'resolved'.
   */
  async recordInstructorDecision(
    disputeId: string,
    instructorId: string,
    decision: DisputeDecisionType,
    rationale: string
  ): Promise<void> {
    const trimmedRationale = rationale.trim();
    if (trimmedRationale.length < 10) {
      throw new Error('A written rationale of at least 10 characters is required for audit compliance.');
    }

    const { error } = await supabase.from('dispute_decisions').upsert(
      {
        dispute_id: disputeId,
        instructor_id: instructorId,
        decision,
        rationale: trimmedRationale,
        decided_at: new Date().toISOString(),
      },
      { onConflict: 'dispute_id' }
    );

    if (error) {
      throw new Error(`Failed to record instructor decision: ${error.message}`);
    }
  },
};
