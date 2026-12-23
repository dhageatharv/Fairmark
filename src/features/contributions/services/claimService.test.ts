import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  claimService,
  getAuthorColor,
  formatLoggedDate,
} from './claimService';
import { supabase } from '../../../lib/supabase';

vi.mock('../../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
  },
  isDemoMode: vi.fn(() => false),
}));

describe('Claim Service Layer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Helpers', () => {
    it('returns blue color for current user, deterministic color for others', () => {
      expect(getAuthorColor('user-1', true)).toBe('text-blue-700');
      expect(getAuthorColor('user-2', false)).toMatch(/text-(purple|emerald|amber|indigo|rose)-700/);
    });

    it('formats logged date nicely', () => {
      expect(formatLoggedDate('2026-10-21T00:00:00Z')).toMatch(/Logged Oct 21, 2026/);
      expect(formatLoggedDate(null)).toBe('Just now');
      expect(formatLoggedDate('invalid-date')).toBe('Recently');
    });
  });

  describe('fetchClaimsByProject', () => {
    it('returns empty array if projectId is missing', async () => {
      const claims = await claimService.fetchClaimsByProject('');
      expect(claims).toEqual([]);
    });

    it('fetches claims, joins author profiles, tasks, and reviews with status computation', async () => {
      const mockClaims = [
        {
          id: 'claim-1',
          project_id: 'proj-1',
          author_id: 'user-1',
          task_id: 'task-1',
          title: 'Implemented consensus',
          description: 'Raft consensus heartbeat',
          self_reported_hours: 4.5,
          evidence_type: 'link',
          evidence_value: 'https://github.com/pr/1',
          evidence_size: null,
          created_at: '2026-10-21T00:00:00Z',
          updated_at: '2026-10-21T00:00:00Z',
        },
      ];

      const mockProfiles = [
        { id: 'user-1', name: 'Alex Rivera', email: 'alex@uni.edu', role: 'student' },
      ];

      const mockTasks = [{ id: 'task-1', title: 'Raft consensus heartbeat' }];

      const mockReviews = [
        {
          id: 'rev-1',
          claim_id: 'claim-1',
          reviewer_id: 'user-2',
          review_type: 'acknowledged',
          flag_reason: null,
        },
      ];

      vi.mocked(supabase.from).mockImplementation((table: string) => {
        if (table === 'contribution_claims') {
          return {
            select: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                order: vi.fn().mockResolvedValue({ data: mockClaims, error: null }),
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
        if (table === 'tasks') {
          return {
            select: vi.fn().mockReturnValue({
              in: vi.fn().mockResolvedValue({ data: mockTasks, error: null }),
            }),
          } as any;
        }
        if (table === 'claim_reviews') {
          return {
            select: vi.fn().mockReturnValue({
              in: vi.fn().mockResolvedValue({ data: mockReviews, error: null }),
            }),
          } as any;
        }
        return {} as any;
      });

      const claims = await claimService.fetchClaimsByProject('proj-1', 'user-1');

      expect(claims).toHaveLength(1);
      const c = claims[0]!;
      expect(c.title).toBe('Implemented consensus');
      expect(c.author).toBe('Alex Rivera (You)');
      expect(c.isYou).toBe(true);
      expect(c.status).toBe('Peer Acknowledged');
      expect(c.statusVariant).toBe('info');
      expect(c.selfReportedHours).toBe(4.5);
      expect(c.taskTitle).toBe('Raft consensus heartbeat');
    });

    it('exposes peer flag reason to team leader, claim author, and other project members', async () => {
      const mockClaims = [
        {
          id: 'claim-flagged-1',
          project_id: 'proj-1',
          author_id: 'user-author',
          task_id: null,
          title: 'Built auth middleware',
          description: 'Added token validation middleware',
          self_reported_hours: 3.0,
          evidence_type: 'none',
          evidence_value: null,
          evidence_size: null,
          created_at: '2026-10-21T00:00:00Z',
          updated_at: '2026-10-21T00:00:00Z',
        },
      ];

      const mockProfiles = [
        { id: 'user-author', name: 'Sam Chen', email: 'sam@uni.edu', role: 'student' },
      ];

      const mockReviews = [
        {
          id: 'rev-flag-1',
          claim_id: 'claim-flagged-1',
          reviewer_id: 'user-flagger',
          review_type: 'flagged',
          flag_reason: 'Missing commit link for validation changes',
        },
        {
          id: 'rev-ack-1',
          claim_id: 'claim-flagged-1',
          reviewer_id: 'user-leader',
          review_type: 'acknowledged',
          flag_reason: null,
        },
      ];

      vi.mocked(supabase.from).mockImplementation((table: string) => {
        if (table === 'contribution_claims') {
          return {
            select: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                order: vi.fn().mockResolvedValue({ data: mockClaims, error: null }),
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
        if (table === 'claim_reviews') {
          return {
            select: vi.fn().mockReturnValue({
              in: vi.fn().mockResolvedValue({ data: mockReviews, error: null }),
            }),
          } as any;
        }
        return {} as any;
      });

      // 1. View as Team Leader (who acknowledged but did not flag)
      const leaderClaims = await claimService.fetchClaimsByProject('proj-1', 'user-leader');
      expect(leaderClaims[0]!.status).toBe('Peer Flagged for Review');
      expect(leaderClaims[0]!.userReview).toBe('acknowledged');
      expect(leaderClaims[0]!.flagReason).toBe('Missing commit link for validation changes');
      expect(leaderClaims[0]!.flagReasons).toEqual(['Missing commit link for validation changes']);

      // 2. View as Claim Author
      const authorClaims = await claimService.fetchClaimsByProject('proj-1', 'user-author');
      expect(authorClaims[0]!.isYou).toBe(true);
      expect(authorClaims[0]!.userReview).toBe('none');
      expect(authorClaims[0]!.flagReason).toBe('Missing commit link for validation changes');
      expect(authorClaims[0]!.flagReasons).toEqual(['Missing commit link for validation changes']);

      // 3. View as another Project Member who has not reviewed yet
      const otherMemberClaims = await claimService.fetchClaimsByProject('proj-1', 'user-other-member');
      expect(otherMemberClaims[0]!.userReview).toBe('none');
      expect(otherMemberClaims[0]!.flagReason).toBe('Missing commit link for validation changes');
      expect(otherMemberClaims[0]!.flagReasons).toEqual(['Missing commit link for validation changes']);
    });
  });

  describe('createClaim', () => {
    it('validates claim title, description, and hours range', async () => {
      await expect(
        claimService.createClaim('proj-1', {
          authorId: 'user-1',
          title: '  ',
          description: 'Valid desc',
          selfReportedHours: 5,
          evidenceType: 'none',
        })
      ).rejects.toThrow('Claim title is required.');

      await expect(
        claimService.createClaim('proj-1', {
          authorId: 'user-1',
          title: 'Valid title',
          description: '',
          selfReportedHours: 5,
          evidenceType: 'none',
        })
      ).rejects.toThrow('Work description is required.');

      await expect(
        claimService.createClaim('proj-1', {
          authorId: 'user-1',
          title: 'Valid title',
          description: 'Valid desc',
          selfReportedHours: -2,
          evidenceType: 'none',
        })
      ).rejects.toThrow('Self-reported hours must be greater than zero.');

      await expect(
        claimService.createClaim('proj-1', {
          authorId: 'user-1',
          title: 'Valid title',
          description: 'Valid desc',
          selfReportedHours: 200,
          evidenceType: 'none',
        })
      ).rejects.toThrow('Self-reported hours cannot exceed 168 hours');
    });

    it('inserts claim and returns row', async () => {
      const mockInserted = {
        id: 'new-claim-uuid',
        project_id: 'proj-1',
        author_id: 'user-1',
        task_id: 'task-1',
        title: 'CI setup',
        description: 'GitHub workflows',
        self_reported_hours: 3.5,
        evidence_type: 'none',
        evidence_value: null,
        evidence_size: null,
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

      const res = await claimService.createClaim('proj-1', {
        authorId: 'user-1',
        title: 'CI setup',
        description: 'GitHub workflows',
        selfReportedHours: 3.5,
        evidenceType: 'none',
        taskId: 'task-1',
      });

      expect(res.id).toBe('new-claim-uuid');
      expect(res.title).toBe('CI setup');
    });
  });

  describe('Peer Review Operations', () => {
    it('prevents self-acknowledgement and self-flagging', async () => {
      await expect(
        claimService.acknowledgeClaim('claim-1', 'user-1', 'user-1')
      ).rejects.toThrow(/Students cannot acknowledge their own contribution claims/);

      await expect(
        claimService.flagClaim('claim-1', 'user-1', 'Reason here', 'user-1')
      ).rejects.toThrow(/Students cannot flag their own contribution claims/);
    });

    it('prevents self-acknowledgement and self-flagging even when claimAuthorId is not provided', async () => {
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: { author_id: 'user-1' },
              error: null,
            }),
          }),
        }),
      } as any);

      await expect(
        claimService.acknowledgeClaim('claim-1', 'user-1')
      ).rejects.toThrow(/Students cannot acknowledge their own contribution claims/);

      await expect(
        claimService.flagClaim('claim-1', 'user-1', 'Reason here')
      ).rejects.toThrow(/Students cannot flag their own contribution claims/);
    });

    it('enforces minimum flag reason length of 3 characters', async () => {
      await expect(
        claimService.flagClaim('claim-1', 'user-2', 'no', 'user-1')
      ).rejects.toThrow(/A flag reason of at least 3 characters is required/);
    });

    it('successfully records peer acknowledgement in claim_reviews', async () => {
      vi.mocked(supabase.from).mockReturnValue({
        upsert: vi.fn().mockResolvedValue({ error: null }),
      } as any);

      await expect(
        claimService.acknowledgeClaim('claim-1', 'user-2', 'user-1')
      ).resolves.toBeUndefined();
    });

    it('successfully records peer flag in claim_reviews', async () => {
      vi.mocked(supabase.from).mockReturnValue({
        upsert: vi.fn().mockResolvedValue({ error: null }),
      } as any);

      await expect(
        claimService.flagClaim('claim-1', 'user-2', 'Needs verification', 'user-1')
      ).resolves.toBeUndefined();
    });

    it('deletes peer review on undo', async () => {
      vi.mocked(supabase.from).mockReturnValue({
        delete: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({ error: null }),
          }),
        }),
      } as any);

      await expect(
        claimService.undoClaimReview('claim-1', 'user-2')
      ).resolves.toBeUndefined();
    });
  });
});
