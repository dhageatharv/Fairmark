import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  disputeService,
  formatDisputeDate,
} from './disputeService';
import { supabase } from '../../../lib/supabase';

vi.mock('../../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
  },
  isDemoMode: vi.fn(() => false),
}));

describe('Dispute Service Layer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('formatDisputeDate', () => {
    it('formats dispute timestamp cleanly', () => {
      expect(formatDisputeDate('2026-10-22T09:15:00Z')).toMatch(/Oct 22, 2026/);
      expect(formatDisputeDate(null)).toBe('Just now');
      expect(formatDisputeDate('invalid-date')).toBe('Recently');
    });
  });

  describe('fetchDisputesByProject', () => {
    it('returns empty array if projectId is missing', async () => {
      const disputes = await disputeService.fetchDisputesByProject('');
      expect(disputes).toEqual([]);
    });

    it('fetches disputes, claims, submitters, decisions, and audit history', async () => {
      const mockDisputes = [
        {
          id: 'disp-1',
          project_id: 'proj-1',
          claim_id: 'claim-1',
          submitted_by: 'user-1',
          category: 'flag_appeal',
          explanation: 'I provided complete pull request logs.',
          status: 'resolved',
          created_at: '2026-10-22T09:15:00Z',
          updated_at: '2026-10-23T10:00:00Z',
        },
      ];

      const mockClaims = [
        { id: 'claim-1', title: 'Configured automated CI', author_id: 'user-1' },
      ];

      const mockDecisions = [
        {
          id: 'dec-1',
          dispute_id: 'disp-1',
          instructor_id: 'user-inst',
          decision: 'upheld',
          rationale: 'Evidence links verify the completed workflow run.',
          decided_at: '2026-10-23T10:00:00Z',
          updated_at: '2026-10-23T10:00:00Z',
        },
      ];

      const mockHistory = [
        {
          id: 'hist-1',
          dispute_id: 'disp-1',
          actor_id: 'user-1',
          actor_role: 'student',
          action: 'dispute_filed',
          notes: 'Appeal submitted',
          created_at: '2026-10-22T09:15:00Z',
        },
        {
          id: 'hist-2',
          dispute_id: 'disp-1',
          actor_id: 'user-inst',
          actor_role: 'instructor',
          action: 'decision_recorded',
          notes: 'Upheld',
          created_at: '2026-10-23T10:00:00Z',
        },
      ];

      const mockProfiles = [
        { id: 'user-1', name: 'Jordan Lee', email: 'jordan@uni.edu', role: 'student' },
        { id: 'user-inst', name: 'Prof. Davis', email: 'davis@uni.edu', role: 'instructor' },
      ];

      vi.mocked(supabase.from).mockImplementation((table: string) => {
        if (table === 'disputes') {
          return {
            select: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                order: vi.fn().mockResolvedValue({ data: mockDisputes, error: null }),
              }),
            }),
          } as any;
        }
        if (table === 'contribution_claims') {
          return {
            select: vi.fn().mockReturnValue({
              in: vi.fn().mockResolvedValue({ data: mockClaims, error: null }),
            }),
          } as any;
        }
        if (table === 'dispute_decisions') {
          return {
            select: vi.fn().mockReturnValue({
              in: vi.fn().mockResolvedValue({ data: mockDecisions, error: null }),
            }),
          } as any;
        }
        if (table === 'dispute_history') {
          return {
            select: vi.fn().mockReturnValue({
              in: vi.fn().mockReturnValue({
                order: vi.fn().mockResolvedValue({ data: mockHistory, error: null }),
              }),
            }),
          } as any;
        }
        if (table === 'profiles') {
          return {
            select: vi.fn().mockReturnValue({
              in: vi.fn().mockResolvedValue({ data: mockProfiles, error: null }),
            }),
          } as any;
        }
        return {} as any;
      });

      const disputes = await disputeService.fetchDisputesByProject('proj-1');

      expect(disputes).toHaveLength(1);
      const d = disputes[0]!;
      expect(d.claimTitle).toBe('Configured automated CI');
      expect(d.submittedByUserName).toBe('Jordan Lee');
      expect(d.status).toBe('resolved');
      expect(d.decision).toBeDefined();
      expect(d.decision?.decision).toBe('upheld');
      expect(d.decision?.instructorName).toBe('Prof. Davis');
      expect(d.history).toHaveLength(2);
      expect(d.history[0]!.action).toBe('dispute_filed');
      expect(d.history[1]!.action).toBe('decision_recorded');
    });
  });

  describe('createDispute', () => {
    it('requires a written explanation of at least 10 characters', async () => {
      await expect(
        disputeService.createDispute('proj-1', {
          claimId: 'claim-1',
          category: 'flag_appeal',
          explanation: 'Too short',
          submittedBy: 'user-1',
        })
      ).rejects.toThrow(/at least 10 characters/);
    });

    it('inserts dispute and returns row', async () => {
      const mockInserted = {
        id: 'new-disp-uuid',
        project_id: 'proj-1',
        claim_id: 'claim-1',
        submitted_by: 'user-1',
        category: 'flag_appeal',
        explanation: 'Detailed explanation about completed test workflows.',
        status: 'open',
        created_at: '2026-10-29T00:00:00Z',
        updated_at: '2026-10-29T00:00:00Z',
      };

      vi.mocked(supabase.from).mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: mockInserted, error: null }),
          }),
        }),
      } as any);

      const res = await disputeService.createDispute('proj-1', {
        claimId: 'claim-1',
        category: 'flag_appeal',
        explanation: 'Detailed explanation about completed test workflows.',
        submittedBy: 'user-1',
      });

      expect(res.id).toBe('new-disp-uuid');
      expect(res.status).toBe('open');
    });

    it('handles unique active dispute constraint gracefully', async () => {
      vi.mocked(supabase.from).mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: null,
              error: { message: 'duplicate key value violates unique constraint "idx_disputes_unique_active"' },
            }),
          }),
        }),
      } as any);

      await expect(
        disputeService.createDispute('proj-1', {
          claimId: 'claim-1',
          category: 'flag_appeal',
          explanation: 'Another duplicate dispute attempt.',
          submittedBy: 'user-1',
        })
      ).rejects.toThrow(/already pending review/);
    });
  });

  describe('updateDisputeStatus', () => {
    it('updates dispute status', async () => {
      vi.mocked(supabase.from).mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({ error: null }),
        }),
      } as any);

      await expect(
        disputeService.updateDisputeStatus('disp-1', 'under_review')
      ).resolves.toBeUndefined();
    });
  });

  describe('recordInstructorDecision', () => {
    it('requires a written rationale of at least 10 characters', async () => {
      await expect(
        disputeService.recordInstructorDecision('disp-1', 'inst-1', 'upheld', 'short')
      ).rejects.toThrow(/at least 10 characters/);
    });

    it('upserts official decision into dispute_decisions', async () => {
      vi.mocked(supabase.from).mockReturnValue({
        upsert: vi.fn().mockResolvedValue({ error: null }),
      } as any);

      await expect(
        disputeService.recordInstructorDecision(
          'disp-1',
          'inst-1',
          'upheld',
          'Verified by reviewing commit logs and CI artifacts.'
        )
      ).resolves.toBeUndefined();
    });
  });
});
