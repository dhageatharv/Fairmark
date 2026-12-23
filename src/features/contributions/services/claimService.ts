import { supabase } from '../../../lib/supabase';
import type { ContributionClaimData } from '../components/ContributionClaimsList';
import type { Database } from '../../../types/database.types';

type ClaimRow = Database['public']['Tables']['contribution_claims']['Row'];
type ReviewRow = Database['public']['Tables']['claim_reviews']['Row'];
type ProfileRow = Database['public']['Tables']['profiles']['Row'];

const COLOR_PALETTE = [
  'text-blue-700',
  'text-purple-700',
  'text-emerald-700',
  'text-amber-700',
  'text-indigo-700',
  'text-rose-700',
];

export function getAuthorColor(authorId: string, isYou: boolean): string {
  if (isYou) return 'text-blue-700';
  let hash = 0;
  for (let i = 0; i < authorId.length; i++) {
    hash = (hash << 5) - hash + authorId.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % COLOR_PALETTE.length;
  return COLOR_PALETTE[index] || 'text-purple-700';
}

export function formatLoggedDate(timestamp?: string | null): string {
  if (!timestamp) return 'Just now';
  try {
    const d = new Date(timestamp);
    if (isNaN(d.getTime())) return 'Recently';
    return `Logged ${d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })}`;
  } catch {
    return 'Recently';
  }
}

export const claimService = {
  /**
   * Fetches all contribution claims for a project, including author profiles,
   * associated tasks, and peer reviews.
   */
  async fetchClaimsByProject(
    projectId: string,
    currentUserId?: string
  ): Promise<ContributionClaimData[]> {
    if (!projectId) return [];

    // 1. Fetch claims for the project
    const { data: claimRows, error: claimError } = await supabase
      .from('contribution_claims')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });

    if (claimError) {
      throw new Error(`Failed to load contribution claims: ${claimError.message}`);
    }

    if (!claimRows || claimRows.length === 0) {
      return [];
    }

    const claimIds = claimRows.map((c) => c.id);
    const authorIds = Array.from(new Set(claimRows.map((c) => c.author_id)));
    const taskIds = Array.from(
      new Set(claimRows.map((c) => c.task_id).filter((id): id is string => Boolean(id)))
    );

    // 2. Fetch author profiles
    const { data: profilesData, error: profError } = await supabase
      .from('profiles')
      .select('id, name, email, role')
      .in('id', authorIds);

    if (profError) {
      throw new Error(`Failed to load claim author profiles: ${profError.message}`);
    }

    const profileMap = new Map<string, ProfileRow>();
    (profilesData || []).forEach((p) => profileMap.set(p.id, p as ProfileRow));

    // 3. Fetch task titles
    const taskMap = new Map<string, string>();
    if (taskIds.length > 0) {
      const { data: tasksData, error: taskError } = await supabase
        .from('tasks')
        .select('id, title')
        .in('id', taskIds);

      if (!taskError && tasksData) {
        tasksData.forEach((t) => taskMap.set(t.id, t.title));
      }
    }

    // 4. Fetch peer reviews for these claims
    const { data: reviewsData, error: revError } = await supabase
      .from('claim_reviews')
      .select('*')
      .in('claim_id', claimIds);

    if (revError) {
      throw new Error(`Failed to load peer reviews: ${revError.message}`);
    }

    // Group reviews by claim_id
    const reviewsByClaim = new Map<string, ReviewRow[]>();
    (reviewsData || []).forEach((r) => {
      const existing = reviewsByClaim.get(r.claim_id) || [];
      existing.push(r as ReviewRow);
      reviewsByClaim.set(r.claim_id, existing);
    });

    // 5. Map each claim row into frontend model
    return claimRows.map((cRow) => {
      const isYou = Boolean(currentUserId && cRow.author_id === currentUserId);
      const authorProf = profileMap.get(cRow.author_id);
      const authorName = authorProf?.name || 'Unknown Student';
      const displayName = isYou ? `${authorName} (You)` : authorName;

      const claimReviews = reviewsByClaim.get(cRow.id) || [];
      const userReviewRecord = claimReviews.find((r) => r.reviewer_id === currentUserId);

      const flaggedReviews = claimReviews.filter(
        (r) => r.review_type === 'flagged' && Boolean(r.flag_reason?.trim())
      );
      const flagReasons = Array.from(
        new Set(
          flaggedReviews
            .map((r) => r.flag_reason!.trim())
            .filter(Boolean)
        )
      );

      // Prefer the current user's own flag reason if they flagged it, otherwise show peer flag reasons
      const effectiveFlagReason =
        userReviewRecord?.review_type === 'flagged' && userReviewRecord.flag_reason?.trim()
          ? userReviewRecord.flag_reason.trim()
          : flagReasons.length > 0
          ? flagReasons.join(' | ')
          : undefined;

      const hasFlag = claimReviews.some((r) => r.review_type === 'flagged');
      const hasAck = claimReviews.some((r) => r.review_type === 'acknowledged');

      let status = 'Awaiting Peer Review';
      let statusVariant: ContributionClaimData['statusVariant'] = 'warning';

      if (hasFlag) {
        status = 'Peer Flagged for Review';
        statusVariant = 'warning';
      } else if (hasAck) {
        status = 'Peer Acknowledged';
        statusVariant = 'info';
      }

      const taskTitle = cRow.task_id
        ? taskMap.get(cRow.task_id) || 'General Project Work'
        : 'General Project Work';

      return {
        id: cRow.id,
        author: displayName,
        isYou,
        authorColor: getAuthorColor(cRow.author_id, isYou),
        title: cRow.title,
        description: cRow.description,
        status,
        statusVariant,
        evidenceType: cRow.evidence_type as 'none' | 'file' | 'link',
        evidenceValue: cRow.evidence_value || undefined,
        evidenceSize: cRow.evidence_size || undefined,
        selfReportedHours: Number(cRow.self_reported_hours || 0),
        loggedDate: formatLoggedDate(cRow.created_at),
        taskTitle,
        taskId: cRow.task_id || undefined,
        authorId: cRow.author_id,
        userReview: userReviewRecord ? (userReviewRecord.review_type as 'acknowledged' | 'flagged') : 'none',
        flagReason: effectiveFlagReason,
        flagReasons: flagReasons.length > 0 ? flagReasons : undefined,
      };
    });
  },

  /**
   * Submits a new contribution claim to Supabase.
   */
  async createClaim(
    projectId: string,
    data: {
      authorId: string;
      title: string;
      description: string;
      selfReportedHours: number;
      evidenceType: 'none' | 'file' | 'link';
      evidenceValue?: string;
      evidenceSize?: string;
      taskId?: string;
    }
  ): Promise<ClaimRow> {
    const trimmedTitle = data.title.trim();
    const trimmedDesc = data.description.trim();

    if (!trimmedTitle) throw new Error('Claim title is required.');
    if (!trimmedDesc) throw new Error('Work description is required.');
    if (!data.selfReportedHours || data.selfReportedHours <= 0) {
      throw new Error('Self-reported hours must be greater than zero.');
    }
    if (data.selfReportedHours > 168) {
      throw new Error('Self-reported hours cannot exceed 168 hours in a single claim.');
    }

    const taskId = data.taskId && data.taskId !== 'general' ? data.taskId : null;

    const { data: inserted, error } = await supabase
      .from('contribution_claims')
      .insert({
        project_id: projectId,
        author_id: data.authorId,
        title: trimmedTitle,
        description: trimmedDesc,
        self_reported_hours: data.selfReportedHours,
        evidence_type: data.evidenceType,
        evidence_value: data.evidenceValue?.trim() || null,
        evidence_size: data.evidenceSize?.trim() || null,
        task_id: taskId,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to save contribution claim: ${error.message}`);
    }

    return inserted;
  },

  /**
   * Records a peer acknowledgement for a contribution claim.
   * Enforces that students cannot review their own claim.
   */
  async acknowledgeClaim(
    claimId: string,
    reviewerId: string,
    claimAuthorId?: string
  ): Promise<void> {
    let authorId = claimAuthorId;
    if (!authorId) {
      const { data: claimData } = await supabase
        .from('contribution_claims')
        .select('author_id')
        .eq('id', claimId)
        .single();
      if (claimData) {
        authorId = claimData.author_id;
      }
    }

    if (authorId && authorId === reviewerId) {
      throw new Error('Students cannot acknowledge their own contribution claims.');
    }

    const { error } = await supabase.from('claim_reviews').upsert(
      {
        claim_id: claimId,
        reviewer_id: reviewerId,
        review_type: 'acknowledged',
        flag_reason: null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'claim_id,reviewer_id' }
    );

    if (error) {
      throw new Error(`Failed to acknowledge claim: ${error.message}`);
    }
  },

  /**
   * Flags a peer contribution claim for clarification or contest.
   * Requires a meaningful explanation (>= 3 chars).
   */
  async flagClaim(
    claimId: string,
    reviewerId: string,
    reason: string,
    claimAuthorId?: string
  ): Promise<void> {
    let authorId = claimAuthorId;
    if (!authorId) {
      const { data: claimData } = await supabase
        .from('contribution_claims')
        .select('author_id')
        .eq('id', claimId)
        .single();
      if (claimData) {
        authorId = claimData.author_id;
      }
    }

    if (authorId && authorId === reviewerId) {
      throw new Error('Students cannot flag their own contribution claims.');
    }

    const trimmedReason = reason.trim();
    if (trimmedReason.length < 3) {
      throw new Error('A flag reason of at least 3 characters is required.');
    }

    const { error } = await supabase.from('claim_reviews').upsert(
      {
        claim_id: claimId,
        reviewer_id: reviewerId,
        review_type: 'flagged',
        flag_reason: trimmedReason,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'claim_id,reviewer_id' }
    );

    if (error) {
      throw new Error(`Failed to flag claim: ${error.message}`);
    }
  },

  /**
   * Undoes/deletes a student's peer review on a claim.
   */
  async undoClaimReview(claimId: string, reviewerId: string): Promise<void> {
    const { error } = await supabase
      .from('claim_reviews')
      .delete()
      .eq('claim_id', claimId)
      .eq('reviewer_id', reviewerId);

    if (error) {
      throw new Error(`Failed to undo claim review: ${error.message}`);
    }
  },
};
