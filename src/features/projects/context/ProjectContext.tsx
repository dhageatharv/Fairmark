import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from '../../auth/context/AuthContext';
import { isDemoMode } from '../../../lib/supabase';
import { projectService } from '../services/projectService';
import { taskService } from '../../tasks/services/taskService';
import { claimService } from '../../contributions/services/claimService';
import { disputeService } from '../../disputes/services/disputeService';
import { TaskItem, MOCK_TASKS } from '../../tasks/components/TaskList';
import {
  ContributionClaimData,
  INITIAL_MOCK_CLAIMS,
} from '../../contributions/components/ContributionClaimsList';
import {
  Dispute,
  DisputeCategory,
  DisputeStatus,
  DisputeDecisionType,
  InstructorDecision,
  DisputeHistoryEntry,
} from '../../disputes/models/dispute';

export interface ProjectMember {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: 'owner' | 'member' | 'instructor';
  joinedDate: string;
}

export interface Project {
  id: string;
  name: string;
  course: string;
  description: string;
  status: 'active' | 'archived';
  invitationCode: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  members: ProjectMember[];
  isSampleProject?: boolean;
  memberCount?: number;
  baseHours: number;
  initialClaimIds?: string[];
  tasks: TaskItem[];
  claims: ContributionClaimData[];
  disputes: Dispute[];
}

const STATUS_VARIANTS: Record<TaskItem['status'], TaskItem['statusVariant']> = {
  Planned: 'neutral',
  'In Progress': 'warning',
  Completed: 'success',
};

export const SAMPLE_DISPUTES: Dispute[] = [
  {
    id: 'disp-sample-1',
    projectId: 'proj-default',
    claimId: 'claim-2',
    claimTitle: 'Configured automated GitHub Actions CI matrix',
    claimAuthor: 'Jordan Lee',
    submittedByUserId: 'user-jordan-lee',
    submittedByUserName: 'Jordan Lee',
    submittedByUserEmail: 'jordan.lee@university.edu',
    createdAt: 'Oct 22, 2026, 09:15 AM',
    category: 'flag_appeal',
    explanation:
      'I provided full YAML workflow commits and run logs in the PR link; requesting flag review.',
    status: 'open',
    isSampleDispute: true,
    history: [
      {
        id: 'hist-sample-1',
        timestamp: 'Oct 22, 2026, 09:15 AM',
        actorId: 'user-jordan-lee',
        actorName: 'Jordan Lee',
        actorRole: 'student',
        action: 'dispute_filed',
        notes: 'Initial appeal filed for clarification flag contest.',
        newStatus: 'open',
      },
    ],
  },
];

export const SAMPLE_PROJECT: Project = {
  id: 'proj-default',
  name: 'Distributed Database Sharding Engine',
  course: 'CS 440 (Distributed Systems)',
  description:
    'Developing a fault-tolerant multi-node sharding system with Raft consensus and automated partition rebalancing.',
  status: 'active',
  invitationCode: 'RAFT-440',
  ownerId: 'user-alex-rivera',
  ownerName: 'Alex Rivera',
  ownerEmail: 'alex.rivera@university.edu',
  isSampleProject: true,
  memberCount: 4,
  baseHours: 18.5,
  initialClaimIds: ['claim-1', 'claim-2', 'claim-3'],
  tasks: MOCK_TASKS,
  claims: INITIAL_MOCK_CLAIMS,
  disputes: SAMPLE_DISPUTES,
  members: [
    {
      id: 'mem-1',
      userId: 'user-alex-rivera',
      name: 'Alex Rivera',
      email: 'alex.rivera@university.edu',
      role: 'owner',
      joinedDate: 'Oct 15, 2026',
    },
    {
      id: 'mem-2',
      userId: 'user-jordan-lee',
      name: 'Jordan Lee',
      email: 'jordan.lee@university.edu',
      role: 'member',
      joinedDate: 'Oct 16, 2026',
    },
    {
      id: 'mem-3',
      userId: 'user-sam-chen',
      name: 'Sam Chen',
      email: 'sam.chen@university.edu',
      role: 'member',
      joinedDate: 'Oct 17, 2026',
    },
    {
      id: 'mem-4',
      userId: 'user-priya-patel',
      name: 'Priya Patel',
      email: 'priya.patel@university.edu',
      role: 'member',
      joinedDate: 'Oct 18, 2026',
    },
  ],
};

export const ML_TASKS: TaskItem[] = [
  {
    id: 't-ml-1',
    title: 'Obstacle avoidance reinforcement learning policy',
    description:
      'PPO simulation agent training in AirSim with proximity sensor penalty rewards.',
    status: 'In Progress',
    statusVariant: 'warning',
    assignedTo: 'Elena Rostova',
    effortEstimate: '~8 hrs (est.)',
  },
  {
    id: 't-ml-2',
    title: 'Stereo vision depth mapping camera calibration',
    description:
      'Intrinsic and extrinsic calibration matrix setup for dual global-shutter sensors.',
    status: 'Completed',
    statusVariant: 'success',
    assignedTo: 'Marcus Vance',
    effortEstimate: '~5 hrs (est.)',
  },
];

export const ML_CLAIMS: ContributionClaimData[] = [
  {
    id: 'claim-ml-1',
    author: 'Elena Rostova',
    isYou: false,
    authorColor: 'text-purple-700',
    title: 'Trained PPO simulation policy in AirSim',
    description:
      'Completed 500k timesteps of collision avoidance training with simulated turbulence.',
    status: 'Peer Acknowledged',
    statusVariant: 'info',
    evidenceType: 'link',
    evidenceValue: 'github.com/fictional-org/drone-ml/pull/4',
    selfReportedHours: 4.0,
    loggedDate: 'Logged Oct 22, 2026',
    taskTitle: 'Obstacle avoidance reinforcement learning policy',
    userReview: 'acknowledged',
  },
  {
    id: 'claim-ml-2',
    author: 'Marcus Vance',
    isYou: false,
    authorColor: 'text-emerald-700',
    title: 'Stereo camera disparity calibration matrix',
    description:
      'Generated calibration YAML and verified sub-millimeter rectification error.',
    status: 'Awaiting Peer Review',
    statusVariant: 'warning',
    evidenceType: 'file',
    evidenceValue: 'stereo_calib_oct22.yaml',
    evidenceSize: '8.4 KB',
    selfReportedHours: 3.5,
    loggedDate: 'Logged Oct 23, 2026',
    taskTitle: 'Stereo vision depth mapping camera calibration',
    userReview: 'none',
  },
];

export const ML_PROJECT: Project = {
  id: 'proj-ml-301',
  name: 'Autonomous Drone Navigation & Obstacle Avoidance',
  course: 'CS 301 (Machine Learning & Robotics)',
  description:
    'Real-time sensor fusion and reinforcement learning policy for multi-rotor obstacle detection in GPS-denied environments.',
  status: 'active',
  invitationCode: 'ML-301',
  ownerId: 'user-elena-rostova',
  ownerName: 'Elena Rostova',
  ownerEmail: 'elena.rostova@university.edu',
  isSampleProject: false,
  memberCount: 2,
  baseHours: 7.5,
  initialClaimIds: ['claim-ml-1', 'claim-ml-2'],
  tasks: ML_TASKS,
  claims: ML_CLAIMS,
  disputes: [],
  members: [
    {
      id: 'mem-ml-1',
      userId: 'user-elena-rostova',
      name: 'Elena Rostova',
      email: 'elena.rostova@university.edu',
      role: 'owner',
      joinedDate: 'Oct 10, 2026',
    },
    {
      id: 'mem-ml-2',
      userId: 'user-marcus-vance',
      name: 'Marcus Vance',
      email: 'marcus.vance@university.edu',
      role: 'member',
      joinedDate: 'Oct 12, 2026',
    },
  ],
};

interface ProjectContextType {
  projects: Project[];
  activeProject: Project;
  allDiscoverableProjects: Project[];
  isLoading: boolean;
  projectError: string | null;
  refreshProjects: () => Promise<void>;
  createProject: (data: {
    name: string;
    course: string;
    description: string;
  }) => Project | Promise<Project>;
  joinProject: (
    code: string
  ) =>
    | { success: boolean; project?: Project; error?: string; alreadyJoined?: boolean }
    | Promise<{ success: boolean; project?: Project; error?: string; alreadyJoined?: boolean }>;
  updateProjectDetails: (
    projectId: string,
    data: { name: string; course: string; description: string }
  ) => { success: boolean; error?: string } | Promise<{ success: boolean; error?: string }>;
  regenerateInvitationCode: (
    projectId: string
  ) =>
    | { success: boolean; newCode?: string; error?: string }
    | Promise<{ success: boolean; newCode?: string; error?: string }>;
  deleteProject: (
    projectId: string
  ) => { success: boolean; message?: string; error?: string } | Promise<{ success: boolean; message?: string; error?: string }>;
  updateTaskStatus: (projectId: string, taskId: string, newStatus: TaskItem['status']) => void;
  addClaim: (projectId: string, newClaim: ContributionClaimData) => void;
  acknowledgeClaim: (projectId: string, claimId: string) => void;
  flagClaim: (projectId: string, claimId: string, reason: string) => void;
  undoClaimReview: (projectId: string, claimId: string) => void;
  createDispute: (
    projectId: string,
    data: { claimId: string; category: DisputeCategory; explanation: string }
  ) =>
    | { success: boolean; dispute?: Dispute; error?: string }
    | Promise<{ success: boolean; dispute?: Dispute; error?: string }>;
  updateDisputeStatus: (
    projectId: string,
    disputeId: string,
    newStatus: DisputeStatus,
    notes?: string
  ) => { success: boolean; error?: string } | Promise<{ success: boolean; error?: string }>;
  recordInstructorDecision: (
    projectId: string,
    disputeId: string,
    decision: DisputeDecisionType,
    rationale: string
  ) => { success: boolean; error?: string } | Promise<{ success: boolean; error?: string }>;
  selectProject: (projectId: string) => void;
  clearProjects: () => void;
  resetToSampleProject: () => void;
  isOwner: (project?: Project) => boolean;
}

export const EMPTY_PROJECT: Project = {
  id: '',
  name: 'No Project Selected',
  course: '',
  description: '',
  status: 'active',
  invitationCode: '',
  ownerId: '',
  ownerName: '',
  ownerEmail: '',
  isSampleProject: false,
  memberCount: 0,
  baseHours: 0,
  initialClaimIds: [],
  tasks: [],
  claims: [],
  disputes: [],
  members: [],
};

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const demo = isDemoMode();

  const [isLoading, setIsLoading] = useState<boolean>(!demo);
  const [projectError, setProjectError] = useState<string | null>(null);

  // Registry of discoverable projects in demo mode
  const [discoverableProjects, setDiscoverableProjects] = useState<Project[]>(
    demo ? [SAMPLE_PROJECT, ML_PROJECT] : []
  );

  // Projects joined by the current user
  const [projects, setProjects] = useState<Project[]>(demo ? [SAMPLE_PROJECT] : []);
  const [activeProject, setActiveProject] = useState<Project>(demo ? SAMPLE_PROJECT : EMPTY_PROJECT);

  async function loadUserProjects(userId: string) {
    setIsLoading(true);
    setProjectError(null);
    try {
      const loaded = await projectService.fetchUserProjects(userId);
      setProjects(loaded);
      if (loaded.length > 0) {
        const first = loaded[0]!;
        setActiveProject((prev) => {
          const found = loaded.find((p) => p.id === prev?.id);
          return found || first;
        });
      } else {
        // Fallback placeholder when user has no projects yet
        setActiveProject(EMPTY_PROJECT);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load projects';
      setProjectError(message);
      setProjects([]);
      setActiveProject(EMPTY_PROJECT);
    } finally {
      setIsLoading(false);
    }
  }

  // Sync initial projects when user changes
  useEffect(() => {
    if (demo) {
      if (user && user.id !== 'user-alex-rivera' && !projects.some((p) => !p.isSampleProject)) {
        setProjects([]);
      } else if (!user || user.id === 'user-alex-rivera') {
        if (!projects.some((p) => p.id === SAMPLE_PROJECT.id)) {
          setProjects([SAMPLE_PROJECT]);
        }
      }
      setIsLoading(false);
      return;
    }

    // Live Supabase mode
    if (!user) {
      setProjects([]);
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setProjectError(null);

    projectService
      .fetchUserProjects(user.id)
      .then((loaded) => {
        if (!isMounted) return;
        setProjects(loaded);
        if (loaded.length > 0) {
          const first = loaded[0]!;
          setActiveProject((prev) => {
            const found = loaded.find((p) => p.id === prev?.id);
            return found || first;
          });
        }
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (!isMounted) return;
        const msg = err instanceof Error ? err.message : 'Failed to load projects';
        setProjectError(msg);
        setProjects([]);
        setActiveProject(EMPTY_PROJECT);
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [user, demo]);

  async function refreshProjects(): Promise<void> {
    if (demo || !user) return;
    await loadUserProjects(user.id);
  }

  function isOwner(project?: Project): boolean {
    const target = project || activeProject;
    if (!target) return false;
    const currentUserId = user?.id || (demo ? 'user-alex-rivera' : '');
    return Boolean(currentUserId && target.ownerId === currentUserId);
  }

  function createProject(data: {
    name: string;
    course: string;
    description: string;
  }): Project | Promise<Project> {
    const trimmedName = data.name.trim();
    const trimmedCourse = data.course.trim();
    const trimmedDesc = data.description.trim();

    if (demo) {
      const generatedCode = `PROJ-${Math.floor(100 + Math.random() * 900)}`;
      const ownerId = user?.id || 'user-alex-rivera';
      const ownerName = user?.name || 'Alex Rivera';
      const ownerEmail = user?.email || 'alex.rivera@university.edu';

      const newProject: Project = {
        id: `proj-${Date.now()}`,
        name: trimmedName,
        course: trimmedCourse,
        description: trimmedDesc || 'No description provided.',
        status: 'active',
        invitationCode: generatedCode,
        ownerId,
        ownerName,
        ownerEmail,
        isSampleProject: false,
        memberCount: 1,
        baseHours: 0,
        initialClaimIds: [],
        tasks: [],
        claims: [],
        disputes: [],
        members: [
          {
            id: `mem-${Date.now()}`,
            userId: ownerId,
            name: ownerName,
            email: ownerEmail,
            role: 'owner',
            joinedDate: 'Just Now',
          },
        ],
      };

      setDiscoverableProjects((prev) => [...prev, newProject]);
      setProjects((prev) => [newProject, ...prev]);
      setActiveProject(newProject);
      return newProject;
    }

    // Live Supabase mode
    return (async () => {
      if (!user) {
        throw new Error('You must be signed in to create a project.');
      }

      const created = await projectService.createProject({
        name: trimmedName,
        course: trimmedCourse,
        description: trimmedDesc,
        ownerId: user.id,
        ownerName: user.name,
        ownerEmail: user.email,
      });

      setProjects((prev) => [created, ...prev]);
      setActiveProject(created);
      return created;
    })();
  }

  function joinProject(
    code: string
  ):
    | { success: boolean; project?: Project; error?: string; alreadyJoined?: boolean }
    | Promise<{ success: boolean; project?: Project; error?: string; alreadyJoined?: boolean }> {
    const normalizedCode = code.trim().toUpperCase();
    if (!normalizedCode) {
      return { success: false, error: 'Please enter an invitation code.' };
    }

    if (demo) {
      const currentUserId = user?.id || 'user-alex-rivera';
      const currentUserName = user?.name || 'Alex Rivera';
      const currentUserEmail = user?.email || 'alex.rivera@university.edu';

      // Find in discoverable session projects
      const targetProject = discoverableProjects.find(
        (p) => p.invitationCode.toUpperCase() === normalizedCode
      );

      if (!targetProject) {
        return {
          success: false,
          error: 'Invalid invitation code. For testing, try mock code RAFT-440 or ML-301.',
        };
      }

      // Check if user is already enrolled in user's projects list
      const existingInProjects = projects.find((p) => p.id === targetProject.id);

      // Ensure user is in members list without duplicates
      const isAlreadyMember = targetProject.members.some(
        (m) => m.userId === currentUserId || (currentUserEmail && m.email === currentUserEmail)
      );

      const updatedMembers: ProjectMember[] = isAlreadyMember
        ? targetProject.members
        : [
            ...targetProject.members,
            {
              id: `mem-${Date.now()}`,
              userId: currentUserId,
              name: currentUserName,
              email: currentUserEmail,
              role: 'member',
              joinedDate: 'Just Now',
            },
          ];

      const updatedProject: Project = {
        ...targetProject,
        members: updatedMembers,
        memberCount: updatedMembers.length,
      };

      // Update discoverable projects
      setDiscoverableProjects((prev) =>
        prev.map((p) => (p.id === updatedProject.id ? updatedProject : p))
      );

      if (existingInProjects) {
        setProjects((prev) =>
          prev.map((p) => (p.id === updatedProject.id ? updatedProject : p))
        );
        setActiveProject(updatedProject);
        return { success: true, project: updatedProject, alreadyJoined: true };
      }

      // Add to user projects
      setProjects((prev) => [updatedProject, ...prev]);
      setActiveProject(updatedProject);
      return { success: true, project: updatedProject, alreadyJoined: false };
    }

    // Live Supabase mode
    return (async () => {
      if (!user) {
        return { success: false, error: 'You must be signed in to join a project.' };
      }

      const rpcResult = await projectService.joinProjectByCode(normalizedCode);
      if (!rpcResult.success || !rpcResult.projectId) {
        return { success: false, error: rpcResult.error || 'Failed to join project.' };
      }

      const joinedProject = await projectService.fetchProjectById(rpcResult.projectId);
      if (!joinedProject) {
        return { success: false, error: 'Joined project, but failed to load project data.' };
      }

      setProjects((prev) => {
        const withoutJoined = prev.filter((p) => p.id !== joinedProject.id);
        return [joinedProject, ...withoutJoined];
      });
      setActiveProject(joinedProject);

      return {
        success: true,
        project: joinedProject,
        alreadyJoined: rpcResult.alreadyJoined,
      };
    })();
  }

  function updateProjectDetails(
    projectId: string,
    data: { name: string; course: string; description: string }
  ): { success: boolean; error?: string } | Promise<{ success: boolean; error?: string }> {
    const trimmedName = data.name.trim();
    const trimmedCourse = data.course.trim();
    const trimmedDesc = data.description.trim();

    if (!trimmedName || !trimmedCourse) {
      return {
        success: false,
        error: 'Project name and course are required.',
      };
    }

    if (demo) {
      const currentUserId = user?.id || 'user-alex-rivera';
      const target = discoverableProjects.find((p) => p.id === projectId);

      if (!target) {
        return { success: false, error: 'Project not found.' };
      }

      if (target.ownerId !== currentUserId) {
        return {
          success: false,
          error: `Only the project owner (${target.ownerName}) can edit project details.`,
        };
      }

      const updatedProject: Project = {
        ...target,
        name: trimmedName,
        course: trimmedCourse,
        description: trimmedDesc || 'No description provided.',
      };

      setDiscoverableProjects((prev) =>
        prev.map((p) => (p.id === projectId ? updatedProject : p))
      );
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? updatedProject : p))
      );

      if (activeProject.id === projectId) {
        setActiveProject(updatedProject);
      }

      return { success: true };
    }

    // Live Supabase mode
    return (async () => {
      const target = projects.find((p) => p.id === projectId);
      if (target && user && target.ownerId !== user.id) {
        return {
          success: false,
          error: `Only the project owner (${target.ownerName}) can edit project details.`,
        };
      }

      const res = await projectService.updateProjectDetails(projectId, {
        name: trimmedName,
        course: trimmedCourse,
        description: trimmedDesc,
      });

      if (!res.success) {
        return res;
      }

      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? { ...p, name: trimmedName, course: trimmedCourse, description: trimmedDesc }
            : p
        )
      );

      setActiveProject((prev) =>
        prev.id === projectId
          ? { ...prev, name: trimmedName, course: trimmedCourse, description: trimmedDesc }
          : prev
      );

      return { success: true };
    })();
  }

  function regenerateInvitationCode(
    projectId: string
  ):
    | { success: boolean; newCode?: string; error?: string }
    | Promise<{ success: boolean; newCode?: string; error?: string }> {
    if (demo) {
      const currentUserId = user?.id || 'user-alex-rivera';
      const target = discoverableProjects.find((p) => p.id === projectId);

      if (!target) {
        return { success: false, error: 'Project not found.' };
      }

      if (target.ownerId !== currentUserId) {
        return {
          success: false,
          error: `Only the project owner (${target.ownerName}) can regenerate the invitation code.`,
        };
      }

      const newCode = `PROJ-${Math.floor(100 + Math.random() * 900)}`;

      const updatedProject: Project = {
        ...target,
        invitationCode: newCode,
      };

      setDiscoverableProjects((prev) =>
        prev.map((p) => (p.id === projectId ? updatedProject : p))
      );
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? updatedProject : p))
      );

      if (activeProject.id === projectId) {
        setActiveProject(updatedProject);
      }

      return { success: true, newCode };
    }

    // Live Supabase mode
    return (async () => {
      const target = projects.find((p) => p.id === projectId);
      if (target && user && target.ownerId !== user.id) {
        return {
          success: false,
          error: `Only the project owner (${target.ownerName}) can regenerate the invitation code.`,
        };
      }

      const res = await projectService.regenerateInvitationCode(projectId);
      if (!res.success || !res.newCode) {
        return res;
      }

      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId ? { ...p, invitationCode: res.newCode! } : p
        )
      );

      setActiveProject((prev) =>
        prev.id === projectId ? { ...prev, invitationCode: res.newCode! } : prev
      );

      return res;
    })();
  }

  function deleteProject(
    projectId: string
  ):
    | { success: boolean; message?: string; error?: string }
    | Promise<{ success: boolean; message?: string; error?: string }> {
    if (demo) {
      const currentUserId = user?.id || 'user-alex-rivera';
      const target =
        discoverableProjects.find((p) => p.id === projectId) ||
        projects.find((p) => p.id === projectId);

      if (!target) {
        return { success: false, error: 'Project not found.' };
      }

      if (target.ownerId !== currentUserId) {
        return {
          success: false,
          error: `Only the project owner (${target.ownerName}) can delete this project.`,
        };
      }

      const remainingProjects = projects.filter((p) => p.id !== projectId);
      setProjects(remainingProjects);
      setDiscoverableProjects((prev) => prev.filter((p) => p.id !== projectId));

      if (activeProject.id === projectId) {
        setActiveProject(remainingProjects[0] || EMPTY_PROJECT);
      }

      return {
        success: true,
        message: `Project "${target.name}" has been permanently deleted.`,
      };
    }

    // Live Supabase mode
    return (async () => {
      const target = projects.find((p) => p.id === projectId);
      if (target && user && target.ownerId !== user.id) {
        return {
          success: false,
          error: `Only the project owner (${target.ownerName}) can delete this project.`,
        };
      }

      const res = await projectService.deleteProject(projectId);
      if (!res.success) {
        return res;
      }

      const remainingProjects = projects.filter((p) => p.id !== projectId);
      setProjects(remainingProjects);
      setDiscoverableProjects((prev) => prev.filter((p) => p.id !== projectId));

      if (activeProject.id === projectId) {
        setActiveProject(remainingProjects[0] || EMPTY_PROJECT);
      }

      return res;
    })();
  }

  function updateTaskStatus(
    projectId: string,
    taskId: string,
    newStatus: TaskItem['status']
  ) {
    function updateProjectTasks(p: Project): Project {
      if (p.id !== projectId) return p;
      return {
        ...p,
        tasks: p.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: newStatus,
                statusVariant: STATUS_VARIANTS[newStatus],
              }
            : t
        ),
      };
    }

    setProjects((prev) => prev.map(updateProjectTasks));
    setDiscoverableProjects((prev) => prev.map(updateProjectTasks));
    setActiveProject((prev) => (prev.id === projectId ? updateProjectTasks(prev) : prev));

    if (!demo && user) {
      taskService.updateTaskStatus(projectId, taskId, newStatus).catch((err: unknown) => {
        console.error('Failed to persist task status to Supabase:', err);
      });
    }
  }

  function addClaim(projectId: string, newClaim: ContributionClaimData) {
    if (demo) {
      function updateProjectClaims(p: Project): Project {
        if (p.id !== projectId) return p;
        return {
          ...p,
          claims: [newClaim, ...p.claims],
        };
      }

      setProjects((prev) => prev.map(updateProjectClaims));
      setDiscoverableProjects((prev) => prev.map(updateProjectClaims));
      setActiveProject((prev) => (prev.id === projectId ? updateProjectClaims(prev) : prev));
      return;
    }

    // Live Supabase mode
    if (!user) return;
    claimService
      .createClaim(projectId, {
        authorId: user.id,
        title: newClaim.title,
        description: newClaim.description,
        selfReportedHours: newClaim.selfReportedHours,
        evidenceType: newClaim.evidenceType,
        evidenceValue: newClaim.evidenceValue,
        evidenceSize: newClaim.evidenceSize,
        taskId: newClaim.taskId,
      })
      .then((inserted) => {
        const persistedClaim: ContributionClaimData = {
          ...newClaim,
          id: inserted.id,
          authorId: user.id,
        };
        function updateProjectClaims(p: Project): Project {
          if (p.id !== projectId) return p;
          return {
            ...p,
            claims: [persistedClaim, ...p.claims],
          };
        }
        setProjects((prev) => prev.map(updateProjectClaims));
        setDiscoverableProjects((prev) => prev.map(updateProjectClaims));
        setActiveProject((prev) => (prev.id === projectId ? updateProjectClaims(prev) : prev));
      })
      .catch((err: unknown) => {
        console.error('Failed to persist claim to Supabase:', err);
      });
  }

  function syncProjectClaimsFromSupabase(projectId: string, userId: string) {
    claimService
      .fetchClaimsByProject(projectId, userId)
      .then((persistedClaims) => {
        const applyClaims = (p: Project): Project =>
          p.id === projectId ? { ...p, claims: persistedClaims } : p;
        setProjects((prev) => prev.map(applyClaims));
        setDiscoverableProjects((prev) => prev.map(applyClaims));
        setActiveProject((prev) => (prev.id === projectId ? applyClaims(prev) : prev));
      })
      .catch((err: unknown) => {
        console.error('Failed to refresh project claims from Supabase:', err);
      });
  }

  function acknowledgeClaim(projectId: string, claimId: string) {
    function updateClaim(p: Project): Project {
      if (p.id !== projectId) return p;
      return {
        ...p,
        claims: p.claims.map((c) => {
          if (c.id === claimId) {
            if (c.isYou) return c;
            const currentReasons =
              c.flagReasons && c.flagReasons.length > 0
                ? c.flagReasons
                : c.flagReason
                ? [c.flagReason]
                : [];
            const remainingReasons =
              c.userReview === 'flagged' && c.flagReason
                ? currentReasons.filter((r) => r !== c.flagReason)
                : currentReasons;
            const hasRemainingFlags = remainingReasons.length > 0;
            return {
              ...c,
              userReview: 'acknowledged',
              status: hasRemainingFlags ? 'Peer Flagged for Review' : 'Peer Acknowledged',
              statusVariant: hasRemainingFlags ? 'warning' : 'info',
              flagReason: hasRemainingFlags ? remainingReasons.join(' | ') : undefined,
              flagReasons: hasRemainingFlags ? remainingReasons : undefined,
            };
          }
          return c;
        }),
      };
    }

    setProjects((prev) => prev.map(updateClaim));
    setDiscoverableProjects((prev) => prev.map(updateClaim));
    setActiveProject((prev) => (prev.id === projectId ? updateClaim(prev) : prev));

    if (!demo && user) {
      const targetProj = projects.find((p) => p.id === projectId) || activeProject;
      const targetClaim = targetProj?.claims.find((c) => c.id === claimId);
      claimService
        .acknowledgeClaim(claimId, user.id, targetClaim?.authorId)
        .then(() => {
          syncProjectClaimsFromSupabase(projectId, user.id);
        })
        .catch((err: unknown) => {
          console.error('Failed to persist acknowledgement in Supabase:', err);
          syncProjectClaimsFromSupabase(projectId, user.id);
        });
    }
  }

  function flagClaim(projectId: string, claimId: string, reason: string) {
    const trimmedReason = reason.trim();
    function updateClaim(p: Project): Project {
      if (p.id !== projectId) return p;
      return {
        ...p,
        claims: p.claims.map((c) => {
          if (c.id === claimId) {
            if (c.isYou) return c;
            const existingReasons =
              c.flagReasons && c.flagReasons.length > 0
                ? c.flagReasons
                : c.flagReason
                ? [c.flagReason]
                : [];
            const nextReasons = Array.from(new Set([trimmedReason, ...existingReasons]));
            return {
              ...c,
              userReview: 'flagged',
              status: demo ? 'Flagged for Clarification' : 'Peer Flagged for Review',
              statusVariant: 'warning',
              flagReason: trimmedReason,
              flagReasons: nextReasons,
            };
          }
          return c;
        }),
      };
    }

    setProjects((prev) => prev.map(updateClaim));
    setDiscoverableProjects((prev) => prev.map(updateClaim));
    setActiveProject((prev) => (prev.id === projectId ? updateClaim(prev) : prev));

    if (!demo && user) {
      const targetProj = projects.find((p) => p.id === projectId) || activeProject;
      const targetClaim = targetProj?.claims.find((c) => c.id === claimId);
      claimService
        .flagClaim(claimId, user.id, trimmedReason, targetClaim?.authorId)
        .then(() => {
          syncProjectClaimsFromSupabase(projectId, user.id);
        })
        .catch((err: unknown) => {
          console.error('Failed to persist claim flag in Supabase:', err);
          syncProjectClaimsFromSupabase(projectId, user.id);
        });
    }
  }

  function undoClaimReview(projectId: string, claimId: string) {
    function updateClaim(p: Project): Project {
      if (p.id !== projectId) return p;
      return {
        ...p,
        claims: p.claims.map((c) => {
          if (c.id === claimId) {
            const currentReasons =
              c.flagReasons && c.flagReasons.length > 0
                ? c.flagReasons
                : c.flagReason
                ? [c.flagReason]
                : [];
            const remainingReasons =
              c.userReview === 'flagged' && c.flagReason
                ? currentReasons.filter((r) => r !== c.flagReason)
                : currentReasons;
            const hasRemainingFlags = remainingReasons.length > 0;
            return {
              ...c,
              userReview: 'none',
              status: hasRemainingFlags ? 'Peer Flagged for Review' : 'Awaiting Peer Review',
              statusVariant: 'warning',
              flagReason: hasRemainingFlags ? remainingReasons.join(' | ') : undefined,
              flagReasons: hasRemainingFlags ? remainingReasons : undefined,
            };
          }
          return c;
        }),
      };
    }

    setProjects((prev) => prev.map(updateClaim));
    setDiscoverableProjects((prev) => prev.map(updateClaim));
    setActiveProject((prev) => (prev.id === projectId ? updateClaim(prev) : prev));

    if (!demo && user) {
      claimService
        .undoClaimReview(claimId, user.id)
        .then(() => {
          syncProjectClaimsFromSupabase(projectId, user.id);
        })
        .catch((err: unknown) => {
          console.error('Failed to undo claim review in Supabase:', err);
          syncProjectClaimsFromSupabase(projectId, user.id);
        });
    }
  }

  function createDispute(
    projectId: string,
    data: { claimId: string; category: DisputeCategory; explanation: string }
  ):
    | { success: boolean; dispute?: Dispute; error?: string }
    | Promise<{ success: boolean; dispute?: Dispute; error?: string }> {
    const explanation = data.explanation.trim();
    if (explanation.length < 10) {
      return {
        success: false,
        error: 'Explanation must be at least 10 characters long.',
      };
    }

    if (demo) {
      const targetProject =
        discoverableProjects.find((p) => p.id === projectId) ||
        projects.find((p) => p.id === projectId);
      if (!targetProject) {
        return { success: false, error: 'Project not found.' };
      }

      const targetClaim = targetProject.claims.find((c) => c.id === data.claimId);
      if (!targetClaim) {
        return { success: false, error: 'Related contribution claim not found.' };
      }

      const currentUserId = user?.id || 'user-alex-rivera';
      const currentUserName = user?.name || 'Alex Rivera';
      const currentUserEmail = user?.email || 'alex.rivera@university.edu';

      // Prevent duplicate active dispute on same claim and category by the same submitter
      const existingActive = (targetProject.disputes || []).find(
        (d) =>
          d.claimId === data.claimId &&
          d.submittedByUserId === currentUserId &&
          d.category === data.category &&
          d.status !== 'resolved'
      );
      if (existingActive) {
        return {
          success: false,
          error: 'An active dispute for this claim and category is already pending review.',
        };
      }

      const nowFormatted = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      const disputeId = `disp-${Date.now()}`;
      const initialHistory: DisputeHistoryEntry = {
        id: `hist-${Date.now()}-1`,
        timestamp: nowFormatted,
        actorId: currentUserId,
        actorName: currentUserName,
        actorRole: (user?.role as 'student' | 'instructor') || 'student',
        action: 'dispute_filed',
        notes: 'Dispute submitted by student for instructor review.',
        newStatus: 'open',
      };

      const newDispute: Dispute = {
        id: disputeId,
        projectId,
        claimId: data.claimId,
        claimTitle: targetClaim.title,
        claimAuthor: targetClaim.author,
        submittedByUserId: currentUserId,
        submittedByUserName: currentUserName,
        submittedByUserEmail: currentUserEmail,
        createdAt: nowFormatted,
        category: data.category,
        explanation,
        status: 'open',
        history: [initialHistory],
      };

      function updateProjectDisputes(p: Project): Project {
        if (p.id !== projectId) return p;
        return {
          ...p,
          disputes: [newDispute, ...(p.disputes || [])],
        };
      }

      setProjects((prev) => prev.map(updateProjectDisputes));
      setDiscoverableProjects((prev) => prev.map(updateProjectDisputes));
      setActiveProject((prev) => (prev.id === projectId ? updateProjectDisputes(prev) : prev));

      return { success: true, dispute: newDispute };
    }

    // Live mode
    return (async () => {
      if (!user) {
        return { success: false, error: 'You must be signed in to submit a dispute.' };
      }

      try {
        await disputeService.createDispute(projectId, {
          claimId: data.claimId,
          category: data.category,
          explanation,
          submittedBy: user.id,
        });

        // Re-fetch project disputes from Supabase with the automated audit history entry
        const updatedDisputes = await disputeService.fetchDisputesByProject(projectId);

        function updateProjectDisputes(p: Project): Project {
          if (p.id !== projectId) return p;
          return {
            ...p,
            disputes: updatedDisputes,
          };
        }

        setProjects((prev) => prev.map(updateProjectDisputes));
        setDiscoverableProjects((prev) => prev.map(updateProjectDisputes));
        setActiveProject((prev) => (prev.id === projectId ? updateProjectDisputes(prev) : prev));

        const created = updatedDisputes[0] || ({} as Dispute);
        return { success: true, dispute: created };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to submit dispute.';
        return { success: false, error: msg };
      }
    })();
  }

  function updateDisputeStatus(
    projectId: string,
    disputeId: string,
    newStatus: DisputeStatus,
    notes?: string
  ): { success: boolean; error?: string } | Promise<{ success: boolean; error?: string }> {
    if (demo) {
      const currentUserId = user?.id || 'user-instructor';
      const currentUserName = user?.name || 'Instructor';
      const currentRole = (user?.role as 'student' | 'instructor') || 'instructor';

      const nowFormatted = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      function updateDispute(p: Project): Project {
        if (p.id !== projectId) return p;
        return {
          ...p,
          disputes: (p.disputes || []).map((d) => {
            if (d.id !== disputeId) return d;
            const historyEntry: DisputeHistoryEntry = {
              id: `hist-${Date.now()}`,
              timestamp: nowFormatted,
              actorId: currentUserId,
              actorName: currentUserName,
              actorRole: currentRole,
              action: 'status_changed',
              previousStatus: d.status,
              newStatus,
              notes: notes || `Dispute status updated from ${d.status} to ${newStatus}.`,
            };
            return {
              ...d,
              status: newStatus,
              history: [...d.history, historyEntry],
            };
          }),
        };
      }

      setProjects((prev) => prev.map(updateDispute));
      setDiscoverableProjects((prev) => prev.map(updateDispute));
      setActiveProject((prev) => (prev.id === projectId ? updateDispute(prev) : prev));

      return { success: true };
    }

    // Live mode
    return (async () => {
      try {
        await disputeService.updateDisputeStatus(disputeId, newStatus);
        const updatedDisputes = await disputeService.fetchDisputesByProject(projectId);

        function updateDispute(p: Project): Project {
          if (p.id !== projectId) return p;
          return {
            ...p,
            disputes: updatedDisputes,
          };
        }

        setProjects((prev) => prev.map(updateDispute));
        setDiscoverableProjects((prev) => prev.map(updateDispute));
        setActiveProject((prev) => (prev.id === projectId ? updateDispute(prev) : prev));

        return { success: true };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to update dispute status.';
        return { success: false, error: msg };
      }
    })();
  }

  function recordInstructorDecision(
    projectId: string,
    disputeId: string,
    decision: DisputeDecisionType,
    rationale: string
  ): { success: boolean; error?: string } | Promise<{ success: boolean; error?: string }> {
    if (user && user.role !== 'instructor') {
      return {
        success: false,
        error: 'Only instructors are authorized to record dispute decisions.',
      };
    }

    const trimmedRationale = rationale.trim();
    if (trimmedRationale.length < 10) {
      return {
        success: false,
        error: 'A written rationale of at least 10 characters is required for adjudication.',
      };
    }

    if (demo) {
      const instructorId = user?.id || 'user-prof-davis';
      const instructorName = user?.name || 'Prof. Davis';

      const nowFormatted = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      const newDecisionObj: InstructorDecision = {
        id: `dec-${Date.now()}`,
        instructorId,
        instructorName,
        decision,
        rationale: trimmedRationale,
        decidedAt: nowFormatted,
      };

      function updateDispute(p: Project): Project {
        if (p.id !== projectId) return p;
        return {
          ...p,
          disputes: (p.disputes || []).map((d) => {
            if (d.id !== disputeId) return d;
            const isReconsideration = !!d.decision;
            const historyEntry: DisputeHistoryEntry = {
              id: `hist-${Date.now()}`,
              timestamp: nowFormatted,
              actorId: instructorId,
              actorName: instructorName,
              actorRole: 'instructor',
              action: isReconsideration ? 'decision_reconsidered' : 'decision_recorded',
              previousStatus: d.status,
              newStatus: 'resolved',
              previousDecision: d.decision?.decision,
              newDecision: decision,
              notes: isReconsideration
                ? `Decision reconsidered. Previous: ${d.decision?.decision}. New: ${decision}. Rationale: "${trimmedRationale}"`
                : `Instructor decision recorded: ${decision}. Rationale: "${trimmedRationale}"`,
            };

            return {
              ...d,
              status: 'resolved',
              decision: newDecisionObj,
              history: [...d.history, historyEntry], // append-only preservation
            };
          }),
          // If decision is 'upheld' on a flag appeal, clear the flag on the claim
          claims: decision === 'upheld'
            ? p.claims.map((c) => {
                const targetDispute = (p.disputes || []).find((disp) => disp.id === disputeId);
                if (targetDispute && targetDispute.claimId === c.id && targetDispute.category === 'flag_appeal') {
                  return {
                    ...c,
                    userReview: 'acknowledged',
                    status: 'Peer Acknowledged',
                    statusVariant: 'info',
                    flagReason: undefined,
                  };
                }
                return c;
              })
            : p.claims,
        };
      }

      setProjects((prev) => prev.map(updateDispute));
      setDiscoverableProjects((prev) => prev.map(updateDispute));
      setActiveProject((prev) => (prev.id === projectId ? updateDispute(prev) : prev));

      return { success: true };
    }

    // Live Supabase mode
    return (async () => {
      if (!user) {
        return { success: false, error: 'Authentication required.' };
      }
      try {
        await disputeService.recordInstructorDecision(
          disputeId,
          user.id,
          decision,
          trimmedRationale
        );

        const updatedDisputes = await disputeService.fetchDisputesByProject(projectId);

        function updateDispute(p: Project): Project {
          if (p.id !== projectId) return p;
          return {
            ...p,
            disputes: updatedDisputes,
          };
        }

        setProjects((prev) => prev.map(updateDispute));
        setDiscoverableProjects((prev) => prev.map(updateDispute));
        setActiveProject((prev) => (prev.id === projectId ? updateDispute(prev) : prev));

        return { success: true };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to record decision.';
        return { success: false, error: msg };
      }
    })();
  }

  function selectProject(projectId: string) {
    const found =
      projects.find((p) => p.id === projectId) ||
      discoverableProjects.find((p) => p.id === projectId);
    if (found) {
      setActiveProject(found);
    }
  }

  function clearProjects() {
    setProjects([]);
  }

  function resetToSampleProject() {
    setProjects([SAMPLE_PROJECT]);
    setActiveProject(SAMPLE_PROJECT);
  }

  return (
    <ProjectContext.Provider
      value={{
        projects,
        activeProject,
        allDiscoverableProjects: discoverableProjects,
        isLoading,
        projectError,
        refreshProjects,
        createProject,
        joinProject,
        updateProjectDetails,
        regenerateInvitationCode,
        deleteProject,
        updateTaskStatus,
        addClaim,
        acknowledgeClaim,
        flagClaim,
        undoClaimReview,
        createDispute,
        updateDisputeStatus,
        recordInstructorDecision,
        selectProject,
        clearProjects,
        resetToSampleProject,
        isOwner,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}
