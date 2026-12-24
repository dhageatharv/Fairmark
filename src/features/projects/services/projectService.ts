import { supabase } from '../../../lib/supabase';
import type { Database } from '../../../types/database.types';
import type { Project, ProjectMember } from '../context/ProjectContext';
import type { TaskItem } from '../../tasks/components/TaskList';
import type { ContributionClaimData } from '../../contributions/components/ContributionClaimsList';
import type { Dispute } from '../../disputes/models/dispute';
import { taskService } from '../../tasks/services/taskService';
import { claimService } from '../../contributions/services/claimService';
import { disputeService } from '../../disputes/services/disputeService';

type ProjectRow = Database['public']['Tables']['projects']['Row'];
type ProfileRow = Database['public']['Tables']['profiles']['Row'];

export function generateInvitationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `PROJ-${rand}`;
}

export function formatJoinedDate(timestamp?: string | null): string {
  if (!timestamp) return 'Recently';
  try {
    const d = new Date(timestamp);
    if (isNaN(d.getTime())) return 'Recently';
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Recently';
  }
}

/**
 * Maps database project, members, and profile records to the frontend Project model.
 */
export function mapDatabaseProjectToModel(
  projectRow: ProjectRow,
  members: ProjectMember[],
  ownerProfile?: { name: string; email: string } | null,
  tasks: TaskItem[] = [],
  claims: ContributionClaimData[] = [],
  disputes: Dispute[] = []
): Project {
  return {
    id: projectRow.id,
    name: projectRow.name,
    course: projectRow.course,
    description: projectRow.description || 'No description provided.',
    status: projectRow.status,
    invitationCode: projectRow.invitation_code,
    ownerId: projectRow.owner_id,
    ownerName: ownerProfile?.name || 'Project Owner',
    ownerEmail: ownerProfile?.email || '',
    members,
    isSampleProject: false,
    memberCount: members.length,
    baseHours: Number(projectRow.base_hours || 0),
    initialClaimIds: claims.map((c) => c.id),
    tasks,
    claims,
    disputes,
  };
}

export const projectService = {
  /**
   * Fetches all projects that the current user owns or is enrolled in.
   */
  async fetchUserProjects(userId: string): Promise<Project[]> {
    if (!userId) return [];

    // 1. Fetch project rows accessible to the user via RLS
    const { data: projectRows, error: projError } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (projError) {
      throw new Error(`Failed to load projects: ${projError.message}`);
    }

    if (!projectRows || projectRows.length === 0) {
      return [];
    }

    const projectIds = projectRows.map((p) => p.id);
    const ownerIds = Array.from(new Set(projectRows.map((p) => p.owner_id)));

    // 2. Fetch members of these projects
    const { data: memberRows, error: memberError } = await supabase
      .from('project_members')
      .select('*')
      .in('project_id', projectIds);

    if (memberError) {
      throw new Error(`Failed to load project members: ${memberError.message}`);
    }

    // 3. Collect all user IDs (owners + members) to fetch profiles
    const memberUserIds = (memberRows || []).map((m) => m.user_id);
    const allProfileIds = Array.from(new Set([...ownerIds, ...memberUserIds]));

    const { data: profileRows, error: profError } = await supabase
      .from('profiles')
      .select('id, name, email, role')
      .in('id', allProfileIds);

    if (profError) {
      throw new Error(`Failed to load member profiles: ${profError.message}`);
    }

    const profileMap = new Map<string, ProfileRow>();
    (profileRows || []).forEach((p) => profileMap.set(p.id, p as ProfileRow));

    // 4. Group members by project_id
    const membersByProject = new Map<string, ProjectMember[]>();
    (memberRows || []).forEach((m) => {
      const prof = profileMap.get(m.user_id);
      const member: ProjectMember = {
        id: m.id,
        userId: m.user_id,
        name: prof?.name || 'Team Member',
        email: prof?.email || '',
        role: m.role as 'owner' | 'member' | 'instructor',
        joinedDate: formatJoinedDate(m.joined_at),
      };
      const existing = membersByProject.get(m.project_id) || [];
      existing.push(member);
      membersByProject.set(m.project_id, existing);
    });

    // 5. Map each project row with tasks, claims, and disputes
    const projectsWithDetails = await Promise.all(
      projectRows.map(async (pRow) => {
        const pMembers = membersByProject.get(pRow.id) || [];
        const ownerProf = profileMap.get(pRow.owner_id);

        let tasks: TaskItem[] = [];
        let claims: ContributionClaimData[] = [];
        let disputes: Dispute[] = [];

        try {
          tasks = await taskService.fetchTasksByProject(pRow.id);
        } catch {
          // Gracefully fallback to empty array if project has no tasks
        }

        try {
          claims = await claimService.fetchClaimsByProject(pRow.id, userId);
        } catch {
          // Gracefully fallback to empty array if project has no claims
        }

        try {
          disputes = await disputeService.fetchDisputesByProject(pRow.id);
        } catch {
          // Gracefully fallback to empty array if project has no disputes
        }

        return mapDatabaseProjectToModel(pRow, pMembers, ownerProf, tasks, claims, disputes);
      })
    );

    return projectsWithDetails;
  },

  /**
   * Fetches a single project with its members, tasks, claims, and disputes by ID.
   */
  async fetchProjectById(projectId: string, currentUserId?: string): Promise<Project | null> {
    if (!projectId) return null;

    const { data: pRow, error: projError } = await supabase
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .maybeSingle();

    if (projError) {
      throw new Error(`Failed to fetch project: ${projError.message}`);
    }
    if (!pRow) return null;

    // Fetch members
    const { data: memberRows, error: memberError } = await supabase
      .from('project_members')
      .select('*')
      .eq('project_id', projectId);

    if (memberError) {
      throw new Error(`Failed to fetch project members: ${memberError.message}`);
    }

    const memberUserIds = (memberRows || []).map((m) => m.user_id);
    const allProfileIds = Array.from(new Set([pRow.owner_id, ...memberUserIds]));

    const { data: profileRows, error: profError } = await supabase
      .from('profiles')
      .select('id, name, email, role')
      .in('id', allProfileIds);

    if (profError) {
      throw new Error(`Failed to fetch member profiles: ${profError.message}`);
    }

    const profileMap = new Map<string, ProfileRow>();
    (profileRows || []).forEach((p) => profileMap.set(p.id, p as ProfileRow));

    const members: ProjectMember[] = (memberRows || []).map((m) => {
      const prof = profileMap.get(m.user_id);
      return {
        id: m.id,
        userId: m.user_id,
        name: prof?.name || 'Team Member',
        email: prof?.email || '',
        role: m.role as 'owner' | 'member' | 'instructor',
        joinedDate: formatJoinedDate(m.joined_at),
      };
    });

    const ownerProf = profileMap.get(pRow.owner_id);

    // Fetch tasks, claims, disputes
    let tasks: TaskItem[] = [];
    let claims: ContributionClaimData[] = [];
    let disputes: Dispute[] = [];

    try {
      tasks = await taskService.fetchTasksByProject(projectId);
    } catch {
      // fallback
    }

    try {
      claims = await claimService.fetchClaimsByProject(projectId, currentUserId);
    } catch {
      // fallback
    }

    try {
      disputes = await disputeService.fetchDisputesByProject(projectId);
    } catch {
      // fallback
    }

    return mapDatabaseProjectToModel(pRow, members, ownerProf, tasks, claims, disputes);
  },

  /**
   * Creates a new project in Supabase.
   * Note: The database trigger `on_project_created_owner_member` automatically creates
   * the owner membership row in `public.project_members` atomically.
   */
  async createProject(data: {
    name: string;
    course: string;
    description: string;
    ownerId: string;
    ownerName?: string;
    ownerEmail?: string;
  }): Promise<Project> {
    const trimmedName = data.name.trim();
    const trimmedCourse = data.course.trim();
    const trimmedDesc = data.description.trim();

    if (!trimmedName) throw new Error('Project name is required.');
    if (!trimmedCourse) throw new Error('Course is required.');
    if (!data.ownerId) throw new Error('Owner ID is required to create a project.');

    const invitationCode = generateInvitationCode();

    const { data: inserted, error: insertError } = await supabase
      .from('projects')
      .insert({
        name: trimmedName,
        course: trimmedCourse,
        description: trimmedDesc,
        invitation_code: invitationCode,
        owner_id: data.ownerId,
        status: 'active',
        base_hours: 0,
      })
      .select()
      .single();

    if (insertError) {
      throw new Error(`Failed to create project: ${insertError.message}`);
    }

    // Owner member was automatically inserted by DB trigger.
    const ownerMember: ProjectMember = {
      id: `mem-${inserted.id}-owner`,
      userId: data.ownerId,
      name: data.ownerName || 'Project Owner',
      email: data.ownerEmail || '',
      role: 'owner',
      joinedDate: 'Just Now',
    };

    return mapDatabaseProjectToModel(
      inserted,
      [ownerMember],
      { name: data.ownerName || 'Project Owner', email: data.ownerEmail || '' }
    );
  },

  /**
   * Joins a project using an invitation code via secure RPC function.
   */
  async joinProjectByCode(
    code: string
  ): Promise<{ success: boolean; projectId?: string; alreadyJoined?: boolean; error?: string }> {
    const normalizedCode = code.trim().toUpperCase();
    if (!normalizedCode) {
      return { success: false, error: 'Please enter an invitation code.' };
    }
    if (normalizedCode.length < 4) {
      return { success: false, error: 'Invitation code must be at least 4 characters.' };
    }

    const { data, error } = await supabase.rpc('join_project_by_code', {
      p_invitation_code: normalizedCode,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    const result = data as {
      success: boolean;
      projectId?: string;
      alreadyJoined?: boolean;
      error?: string;
      message?: string;
    };

    if (!result.success) {
      return { success: false, error: result.error || 'Failed to join project.' };
    }

    return {
      success: true,
      projectId: result.projectId,
      alreadyJoined: result.alreadyJoined,
    };
  },

  /**
   * Updates project details (name, course, description).
   * RLS requires `owner_id = auth.uid()`.
   */
  async updateProjectDetails(
    projectId: string,
    data: { name: string; course: string; description: string }
  ): Promise<{ success: boolean; error?: string }> {
    const trimmedName = data.name.trim();
    const trimmedCourse = data.course.trim();
    const trimmedDesc = data.description.trim();

    if (!trimmedName || !trimmedCourse) {
      return { success: false, error: 'Project name and course are required.' };
    }

    const { error } = await supabase
      .from('projects')
      .update({
        name: trimmedName,
        course: trimmedCourse,
        description: trimmedDesc,
        updated_at: new Date().toISOString(),
      })
      .eq('id', projectId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  },

  /**
   * Regenerates a new unique invitation code for a project.
   * RLS requires `owner_id = auth.uid()`.
   */
  async regenerateInvitationCode(
    projectId: string
  ): Promise<{ success: boolean; newCode?: string; error?: string }> {
    const newCode = generateInvitationCode();

    const { error } = await supabase
      .from('projects')
      .update({
        invitation_code: newCode,
        updated_at: new Date().toISOString(),
      })
      .eq('id', projectId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, newCode };
  },

  /**
   * Permanently deletes a project and its cascading records via secure owner-enforced RPC.
   */
  async deleteProject(
    projectId: string
  ): Promise<{ success: boolean; message?: string; error?: string }> {
    if (!projectId) {
      return { success: false, error: 'Project ID is required.' };
    }

    const { data, error } = await supabase.rpc('delete_project', {
      p_project_id: projectId,
    });

    if (error) {
      if (
        error.message?.includes('schema cache') ||
        error.message?.includes('delete_project') ||
        (error as { code?: string }).code === 'PGRST202'
      ) {
        return {
          success: false,
          error:
            'Database setup required: The delete_project function was not found in the Supabase schema cache. Please apply the migration in Supabase SQL Editor and run: NOTIFY pgrst, \'reload schema\';',
        };
      }
      return { success: false, error: error.message || 'Failed to delete project.' };
    }

    const result = data as {
      success?: boolean;
      message?: string;
      error?: string;
    } | null;

    if (!result || result.success !== true) {
      return {
        success: false,
        error: result?.error || 'Unable to delete project.',
      };
    }

    return {
      success: true,
      message: result.message || 'Project has been permanently deleted.',
    };
  },
};
