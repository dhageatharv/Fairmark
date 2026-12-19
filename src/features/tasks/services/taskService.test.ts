import { describe, it, expect, vi, beforeEach } from 'vitest';
import { taskService, mapDatabaseTaskToModel } from './taskService';
import { supabase } from '../../../lib/supabase';

vi.mock('../../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
  },
  isDemoMode: vi.fn(() => false),
}));

describe('Task Service Layer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('mapDatabaseTaskToModel', () => {
    it('maps task row with correct status variants', () => {
      const planned = mapDatabaseTaskToModel({
        id: 'task-1',
        project_id: 'proj-1',
        title: 'Plan architecture',
        description: 'Design doc',
        status: 'Planned',
        assigned_to: 'Alex',
        effort_estimate: '~4 hrs',
        created_by: 'user-1',
        created_at: '2026-10-20T00:00:00Z',
        updated_at: '2026-10-20T00:00:00Z',
      });
      expect(planned.statusVariant).toBe('neutral');

      const inProgress = mapDatabaseTaskToModel({
        id: 'task-2',
        project_id: 'proj-1',
        title: 'Coding',
        description: '',
        status: 'In Progress',
        assigned_to: 'Sam',
        effort_estimate: '',
        created_by: null,
        created_at: '2026-10-20T00:00:00Z',
        updated_at: '2026-10-20T00:00:00Z',
      });
      expect(inProgress.statusVariant).toBe('warning');

      const completed = mapDatabaseTaskToModel({
        id: 'task-3',
        project_id: 'proj-1',
        title: 'Tests',
        description: '',
        status: 'Completed',
        assigned_to: 'Jordan',
        effort_estimate: '',
        created_by: null,
        created_at: '2026-10-20T00:00:00Z',
        updated_at: '2026-10-20T00:00:00Z',
      });
      expect(completed.statusVariant).toBe('success');
    });
  });

  describe('fetchTasksByProject', () => {
    it('returns empty array if projectId is missing', async () => {
      const tasks = await taskService.fetchTasksByProject('');
      expect(tasks).toEqual([]);
      expect(supabase.from).not.toHaveBeenCalled();
    });

    it('fetches tasks for a project ordered by creation time', async () => {
      const mockRows = [
        {
          id: 't-1',
          project_id: 'proj-1',
          title: 'Implement Raft logic',
          description: 'Leader election',
          status: 'In Progress',
          assigned_to: 'Alex',
          effort_estimate: '~6 hrs',
          created_by: 'user-1',
          created_at: '2026-10-20T00:00:00Z',
          updated_at: '2026-10-20T00:00:00Z',
        },
      ];

      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({ data: mockRows, error: null }),
          }),
        }),
      } as any);

      const tasks = await taskService.fetchTasksByProject('proj-1');
      expect(tasks).toHaveLength(1);
      expect(tasks[0]!.title).toBe('Implement Raft logic');
      expect(tasks[0]!.statusVariant).toBe('warning');
    });

    it('throws error when database query fails', async () => {
      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({
              data: null,
              error: { message: 'RLS permission denied' },
            }),
          }),
        }),
      } as any);

      await expect(taskService.fetchTasksByProject('proj-1')).rejects.toThrow(
        /Failed to load project tasks: RLS permission denied/
      );
    });
  });

  describe('createTask', () => {
    it('rejects empty task title', async () => {
      await expect(
        taskService.createTask('proj-1', { title: '   ' })
      ).rejects.toThrow('Task title is required.');
    });

    it('inserts task and returns mapped model', async () => {
      const mockInserted = {
        id: 'new-task-uuid',
        project_id: 'proj-1',
        title: 'CI setup',
        description: 'GitHub actions',
        status: 'Planned',
        assigned_to: 'Jordan',
        effort_estimate: '~3 hrs',
        created_by: 'user-1',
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

      const res = await taskService.createTask('proj-1', {
        title: 'CI setup',
        description: 'GitHub actions',
        assignedTo: 'Jordan',
        effortEstimate: '~3 hrs',
        createdBy: 'user-1',
      });

      expect(res.id).toBe('new-task-uuid');
      expect(res.title).toBe('CI setup');
      expect(res.status).toBe('Planned');
      expect(res.statusVariant).toBe('neutral');
    });

    it('throws error when task insert fails', async () => {
      vi.mocked(supabase.from).mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: null,
              error: { message: 'Database error' },
            }),
          }),
        }),
      } as any);

      await expect(
        taskService.createTask('proj-1', { title: 'Valid title' })
      ).rejects.toThrow(/Failed to create task: Database error/);
    });
  });

  describe('updateTaskStatus', () => {
    it('updates status in Supabase', async () => {
      vi.mocked(supabase.from).mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({ error: null }),
          }),
        }),
      } as any);

      await expect(
        taskService.updateTaskStatus('proj-1', 'task-1', 'Completed')
      ).resolves.toBeUndefined();
    });

    it('throws error when update fails', async () => {
      vi.mocked(supabase.from).mockReturnValue({
        update: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({
              error: { message: 'Row violated check constraint' },
            }),
          }),
        }),
      } as any);

      await expect(
        taskService.updateTaskStatus('proj-1', 'task-1', 'Completed')
      ).rejects.toThrow(/Failed to update task status/);
    });
  });
});
