import { supabase } from '../../../lib/supabase';
import type { TaskItem } from '../components/TaskList';
import type { Database } from '../../../types/database.types';

type TaskRow = Database['public']['Tables']['tasks']['Row'];

const STATUS_VARIANTS: Record<TaskItem['status'], TaskItem['statusVariant']> = {
  Planned: 'neutral',
  'In Progress': 'warning',
  Completed: 'success',
};

export function mapDatabaseTaskToModel(row: TaskRow): TaskItem {
  const status = row.status as TaskItem['status'];
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    status,
    statusVariant: STATUS_VARIANTS[status] || 'neutral',
    assignedTo: row.assigned_to || 'Unassigned',
    effortEstimate: row.effort_estimate || '',
  };
}

export const taskService = {
  /**
   * Fetches all tasks for a project from Supabase.
   */
  async fetchTasksByProject(projectId: string): Promise<TaskItem[]> {
    if (!projectId) return [];

    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(`Failed to load project tasks: ${error.message}`);
    }

    return (data || []).map(mapDatabaseTaskToModel);
  },

  /**
   * Creates a new task in Supabase.
   */
  async createTask(
    projectId: string,
    data: {
      title: string;
      description?: string;
      assignedTo?: string;
      effortEstimate?: string;
      createdBy?: string;
    }
  ): Promise<TaskItem> {
    const trimmedTitle = data.title.trim();
    if (!trimmedTitle) {
      throw new Error('Task title is required.');
    }

    const { data: inserted, error } = await supabase
      .from('tasks')
      .insert({
        project_id: projectId,
        title: trimmedTitle,
        description: (data.description || '').trim(),
        assigned_to: (data.assignedTo || 'Unassigned').trim(),
        effort_estimate: (data.effortEstimate || '').trim(),
        status: 'Planned',
        created_by: data.createdBy || null,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create task: ${error.message}`);
    }

    return mapDatabaseTaskToModel(inserted);
  },

  /**
   * Updates task status in Supabase.
   */
  async updateTaskStatus(
    projectId: string,
    taskId: string,
    newStatus: TaskItem['status']
  ): Promise<void> {
    const { error } = await supabase
      .from('tasks')
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', taskId)
      .eq('project_id', projectId);

    if (error) {
      throw new Error(`Failed to update task status: ${error.message}`);
    }
  },
};
