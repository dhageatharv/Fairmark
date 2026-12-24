import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  projectService,
  generateInvitationCode,
  formatJoinedDate,
  mapDatabaseProjectToModel,
} from './projectService';
import { supabase } from '../../../lib/supabase';

vi.mock('../../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
    rpc: vi.fn(),
  },
  isDemoMode: vi.fn(() => false),
}));

describe('Project Service Layer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Utility Helpers', () => {
    it('generates invitation code meeting database constraint (>= 4 chars with PROJ- prefix)', () => {
      const code = generateInvitationCode();
      expect(code).toMatch(/^PROJ-[A-Z0-9]{4}$/);
      expect(code.length).toBeGreaterThanOrEqual(4);
    });

    it('formats joined date timestamp cleanly', () => {
      const formatted = formatJoinedDate('2026-10-29T10:00:00Z');
      expect(formatted).toMatch(/Oct 29, 2026/);

      expect(formatJoinedDate(null)).toBe('Recently');
      expect(formatJoinedDate('invalid-date')).toBe('Recently');
    });

    it('maps database project row correctly to frontend Project model', () => {
      const dbRow = {
        id: '11111111-1111-1111-1111-111111111111',
        name: 'Database Engine Project',
        course: 'CS 440',
        description: 'Building a distributed consensus engine.',
        status: 'active' as const,
        invitation_code: 'PROJ-TEST',
        owner_id: 'user-uuid-1',
        instructor_id: null,
        base_hours: 12.5,
        created_at: '2026-10-20T00:00:00Z',
        updated_at: '2026-10-20T00:00:00Z',
      };

      const members = [
        {
          id: 'mem-1',
          userId: 'user-uuid-1',
          name: 'Alice Johnson',
          email: 'alice@uni.edu',
          role: 'owner' as const,
          joinedDate: 'Oct 20, 2026',
        },
      ];

      const model = mapDatabaseProjectToModel(dbRow, members, {
        name: 'Alice Johnson',
        email: 'alice@uni.edu',
      });

      expect(model.id).toBe(dbRow.id);
      expect(model.name).toBe('Database Engine Project');
      expect(model.invitationCode).toBe('PROJ-TEST');
      expect(model.ownerId).toBe('user-uuid-1');
      expect(model.ownerName).toBe('Alice Johnson');
      expect(model.isSampleProject).toBe(false);
      expect(model.baseHours).toBe(12.5);
      expect(model.tasks).toEqual([]);
      expect(model.claims).toEqual([]);
      expect(model.disputes).toEqual([]);
      expect(model.members).toHaveLength(1);
    });
  });

  describe('fetchUserProjects', () => {
    it('returns empty array if userId is empty', async () => {
      const res = await projectService.fetchUserProjects('');
      expect(res).toEqual([]);
      expect(supabase.from).not.toHaveBeenCalled();
    });

    it('fetches projects, joins members and profiles, and returns mapped models', async () => {
      const mockProjects = [
        {
          id: 'proj-1',
          name: 'AI Robotics',
          course: 'CS 501',
          description: 'Autonomous systems',
          status: 'active',
          invitation_code: 'PROJ-AI01',
          owner_id: 'user-1',
          instructor_id: null,
          base_hours: 0,
          created_at: '2026-10-25T00:00:00Z',
          updated_at: '2026-10-25T00:00:00Z',
        },
      ];

      const mockMembers = [
        {
          id: 'mem-1',
          project_id: 'proj-1',
          user_id: 'user-1',
          role: 'owner',
          joined_at: '2026-10-25T00:00:00Z',
        },
        {
          id: 'mem-2',
          project_id: 'proj-1',
          user_id: 'user-2',
          role: 'member',
          joined_at: '2026-10-26T00:00:00Z',
        },
      ];

      const mockProfiles = [
        { id: 'user-1', name: 'Alice Owner', email: 'alice@test.edu', role: 'student' },
        { id: 'user-2', name: 'Bob Member', email: 'bob@test.edu', role: 'student' },
      ];

      vi.mocked(supabase.from).mockImplementation((table: string) => {
        if (table === 'projects') {
          return {
            select: vi.fn().mockReturnValue({
              order: vi.fn().mockResolvedValue({ data: mockProjects, error: null }),
            }),
          } as any;
        }
        if (table === 'project_members') {
          return {
            select: vi.fn().mockReturnValue({
              in: vi.fn().mockResolvedValue({ data: mockMembers, error: null }),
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

      const projects = await projectService.fetchUserProjects('user-1');

      expect(projects).toHaveLength(1);
      const proj = projects[0]!;
      expect(proj.name).toBe('AI Robotics');
      expect(proj.ownerName).toBe('Alice Owner');
      expect(proj.members).toHaveLength(2);
      expect(proj.members[0]!.name).toBe('Alice Owner');
      expect(proj.members[1]!.name).toBe('Bob Member');
      expect(proj.members[1]!.role).toBe('member');
    });

    it('throws error when projects query fails', async () => {
      vi.mocked(supabase.from).mockImplementation((table: string) => {
        if (table === 'projects') {
          return {
            select: vi.fn().mockReturnValue({
              order: vi.fn().mockResolvedValue({
                data: null,
                error: { message: 'Database connection failed' },
              }),
            }),
          } as any;
        }
        return {} as any;
      });

      await expect(projectService.fetchUserProjects('user-1')).rejects.toThrow(
        /Failed to load projects: Database connection failed/
      );
    });
  });

  describe('createProject', () => {
    it('validates project name and course', async () => {
      await expect(
        projectService.createProject({
          name: '',
          course: 'CS 101',
          description: '',
          ownerId: 'user-1',
        })
      ).rejects.toThrow('Project name is required.');

      await expect(
        projectService.createProject({
          name: 'Project Alpha',
          course: '  ',
          description: '',
          ownerId: 'user-1',
        })
      ).rejects.toThrow('Course is required.');

      await expect(
        projectService.createProject({
          name: 'Project Alpha',
          course: 'CS 101',
          description: '',
          ownerId: '',
        })
      ).rejects.toThrow('Owner ID is required to create a project.');
    });

    it('inserts project and returns mapped Project model', async () => {
      const mockInserted = {
        id: 'new-proj-uuid',
        name: 'Distributed Systems',
        course: 'CS 440',
        description: 'New distributed project',
        status: 'active' as const,
        invitation_code: 'PROJ-XYZ1',
        owner_id: 'user-uuid-1',
        instructor_id: null,
        base_hours: 0,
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

      const created = await projectService.createProject({
        name: 'Distributed Systems',
        course: 'CS 440',
        description: 'New distributed project',
        ownerId: 'user-uuid-1',
        ownerName: 'Alice Rivera',
        ownerEmail: 'alice@uni.edu',
      });

      expect(created.id).toBe('new-proj-uuid');
      expect(created.name).toBe('Distributed Systems');
      expect(created.ownerName).toBe('Alice Rivera');
      expect(created.members).toHaveLength(1);
      expect(created.members[0]!.role).toBe('owner');
    });

    it('throws error when database insert fails', async () => {
      vi.mocked(supabase.from).mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: null,
              error: { message: 'Unique constraint violation on invitation_code' },
            }),
          }),
        }),
      } as any);

      await expect(
        projectService.createProject({
          name: 'Test Project',
          course: 'CS 101',
          description: '',
          ownerId: 'user-1',
        })
      ).rejects.toThrow(/Failed to create project: Unique constraint violation/);
    });
  });

  describe('joinProjectByCode', () => {
    it('validates code length client-side before calling RPC', async () => {
      const resEmpty = await projectService.joinProjectByCode('');
      expect(resEmpty.success).toBe(false);
      expect(resEmpty.error).toMatch(/Please enter an invitation code/);

      const resShort = await projectService.joinProjectByCode('AB');
      expect(resShort.success).toBe(false);
      expect(resShort.error).toMatch(/at least 4 characters/);
      expect(supabase.rpc).not.toHaveBeenCalled();
    });

    it('calls join_project_by_code RPC and handles successful enrollment', async () => {
      vi.mocked(supabase.rpc).mockResolvedValue({
        data: {
          success: true,
          projectId: 'joined-proj-uuid',
          alreadyJoined: false,
        },
        error: null,
      } as any);

      const res = await projectService.joinProjectByCode('proj-440');

      expect(supabase.rpc).toHaveBeenCalledWith('join_project_by_code', {
        p_invitation_code: 'PROJ-440',
      });
      expect(res.success).toBe(true);
      expect(res.projectId).toBe('joined-proj-uuid');
      expect(res.alreadyJoined).toBe(false);
    });

    it('returns error when RPC returns failure', async () => {
      vi.mocked(supabase.rpc).mockResolvedValue({
        data: {
          success: false,
          error: 'Invalid invitation code. No active project matches this code.',
        },
        error: null,
      } as any);

      const res = await projectService.joinProjectByCode('INVALID-CODE');

      expect(res.success).toBe(false);
      expect(res.error).toMatch(/Invalid invitation code/);
    });
  });

  describe('updateProjectDetails', () => {
    it('validates required fields', async () => {
      const res = await projectService.updateProjectDetails('proj-1', {
        name: '',
        course: 'CS 101',
        description: '',
      });
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/required/);
    });

    it('updates project row and returns success', async () => {
      vi.mocked(supabase.from).mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({ error: null }),
        }),
      } as any);

      const res = await projectService.updateProjectDetails('proj-1', {
        name: 'Renamed Project',
        course: 'CS 450',
        description: 'Updated desc',
      });

      expect(res.success).toBe(true);
    });

    it('returns error when update fails (e.g. non-owner RLS rejection)', async () => {
      vi.mocked(supabase.from).mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({
            error: { message: 'new row violates row-level security policy for table "projects"' },
          }),
        }),
      } as any);

      const res = await projectService.updateProjectDetails('proj-1', {
        name: 'Renamed Project',
        course: 'CS 450',
        description: '',
      });

      expect(res.success).toBe(false);
      expect(res.error).toMatch(/row-level security policy/);
    });
  });

  describe('regenerateInvitationCode', () => {
    it('generates new code and updates project row', async () => {
      vi.mocked(supabase.from).mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({ error: null }),
        }),
      } as any);

      const res = await projectService.regenerateInvitationCode('proj-1');

      expect(res.success).toBe(true);
      expect(res.newCode).toMatch(/^PROJ-[A-Z0-9]{4}$/);
    });

    it('returns error if database update fails', async () => {
      vi.mocked(supabase.from).mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({
            error: { message: 'Permission denied' },
          }),
        }),
      } as any);

      const res = await projectService.regenerateInvitationCode('proj-1');

      expect(res.success).toBe(false);
      expect(res.error).toBe('Permission denied');
    });
  });

  describe('deleteProject', () => {
    it('validates that projectId is required', async () => {
      const res = await projectService.deleteProject('');
      expect(res.success).toBe(false);
      expect(res.error).toBe('Project ID is required.');
      expect(supabase.rpc).not.toHaveBeenCalled();
    });

    it('calls delete_project RPC and returns success for authorized owner', async () => {
      vi.mocked(supabase.rpc).mockResolvedValueOnce({
        data: {
          success: true,
          message: 'Project "Distributed Engine" and its associated data have been permanently deleted.',
        },
        error: null,
      } as any);

      const res = await projectService.deleteProject('proj-1');

      expect(supabase.rpc).toHaveBeenCalledWith('delete_project', {
        p_project_id: 'proj-1',
      });
      expect(res.success).toBe(true);
      expect(res.message).toMatch(/permanently deleted/i);
    });

    it('returns authorization error when non-owner attempts deletion via database RPC', async () => {
      vi.mocked(supabase.rpc).mockResolvedValueOnce({
        data: {
          success: false,
          error: 'Authorization error: Only the project owner can permanently delete this project.',
        },
        error: null,
      } as any);

      const res = await projectService.deleteProject('proj-1');

      expect(res.success).toBe(false);
      expect(res.error).toMatch(/Only the project owner can permanently delete/i);
    });

    it('returns data retention error when project has formal dispute records', async () => {
      vi.mocked(supabase.rpc).mockResolvedValueOnce({
        data: {
          success: false,
          error: 'Data Retention Policy: Project "Distributed Engine" cannot be permanently deleted because it contains formal academic dispute records.',
        },
        error: null,
      } as any);

      const res = await projectService.deleteProject('proj-1');

      expect(res.success).toBe(false);
      expect(res.error).toMatch(/Data Retention Policy/i);
    });

    it('surfaces clear migration message when delete_project is missing from schema cache (PGRST202)', async () => {
      vi.mocked(supabase.rpc).mockResolvedValueOnce({
        data: null,
        error: {
          code: 'PGRST202',
          message: 'Could not find the function public.delete_project in the schema cache',
        },
      } as any);

      const res = await projectService.deleteProject('proj-1');

      expect(res.success).toBe(false);
      expect(res.error).toMatch(/Database setup required: The delete_project function was not found/i);
    });

    it('never reports false success when RPC returns null or non-true payload', async () => {
      vi.mocked(supabase.rpc).mockResolvedValueOnce({
        data: null,
        error: null,
      } as any);

      const res = await projectService.deleteProject('proj-1');

      expect(res.success).toBe(false);
      expect(res.error).toBe('Unable to delete project.');
    });
  });
});
