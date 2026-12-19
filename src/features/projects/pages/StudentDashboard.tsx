import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProjectHeader, TeamRoster } from '../components/ProjectHeader';
import { ProjectMetrics } from '../components/ProjectMetrics';
import { TaskList, TaskItem } from '../../tasks/components/TaskList';
import {
  ContributionClaimsList,
  ContributionClaimData,
} from '../../contributions/components/ContributionClaimsList';
import { LogContributionModal } from '../../contributions/components/LogContributionModal';
import { ProjectSettingsModal } from '../components/ProjectSettingsModal';
import { SubmitDisputeModal } from '../../disputes/components/SubmitDisputeModal';
import { StudentDisputesModal } from '../../disputes/components/StudentDisputesModal';
import { useProject } from '../context/ProjectContext';
import { useAuth } from '../../auth/context/AuthContext';

export function StudentDashboard() {
  const { user } = useAuth();
  const {
    activeProject,
    updateTaskStatus,
    addClaim,
    acknowledgeClaim,
    flagClaim,
    undoClaimReview,
    createDispute,
  } = useProject();

  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSubmitDisputeOpen, setIsSubmitDisputeOpen] = useState(false);
  const [selectedDisputeClaim, setSelectedDisputeClaim] = useState<ContributionClaimData | null>(null);
  const [isDisputesListOpen, setIsDisputesListOpen] = useState(false);

  const tasks = activeProject?.tasks || [];
  const claims = activeProject?.claims || [];
  const disputes = activeProject?.disputes || [];

  // Base historical hours + newly logged claims
  const baseHours = activeProject?.baseHours || 0;
  const initialIds = new Set(activeProject?.initialClaimIds || []);
  const additionalHours = claims
    .filter((c) => !initialIds.has(c.id))
    .reduce((sum, c) => sum + c.selfReportedHours, 0);

  const totalHours = baseHours + additionalHours;
  const claimsCount = claims.length;

  // Calculate dynamic acknowledged count
  const acknowledgedCount = claims.filter(
    (c) =>
      c.userReview === 'acknowledged' ||
      (c.status.toLowerCase().includes('acknowledged') && c.userReview !== 'flagged')
  ).length;

  // Active (unresolved) disputes count
  const activeDisputes = disputes.filter((d) => d.status !== 'resolved');
  const disputesCount = activeDisputes.length;
  const activeDisputeClaimIds = activeDisputes.map((d) => d.claimId);

  function handleNewClaim(newClaim: ContributionClaimData) {
    if (activeProject) {
      addClaim(activeProject.id, newClaim);
    }
  }

  function handleTaskStatusChange(taskId: string, newStatus: TaskItem['status']) {
    if (activeProject) {
      updateTaskStatus(activeProject.id, taskId, newStatus);
    }
  }

  function handleAcknowledgeClaim(claimId: string) {
    if (activeProject) {
      acknowledgeClaim(activeProject.id, claimId);
    }
  }

  function handleFlagClaim(claimId: string, reason: string) {
    if (activeProject) {
      flagClaim(activeProject.id, claimId, reason);
    }
  }

  function handleUndoReview(claimId: string) {
    if (activeProject) {
      undoClaimReview(activeProject.id, claimId);
    }
  }

  function handleInitiateDispute(claim: ContributionClaimData) {
    setSelectedDisputeClaim(claim);
    setIsSubmitDisputeOpen(true);
  }

  function handleSubmitDispute(data: {
    claimId: string;
    category: import('../../disputes/models/dispute').DisputeCategory;
    explanation: string;
  }) {
    if (!activeProject) {
      return { success: false, error: 'No active project selected.' };
    }
    return createDispute(activeProject.id, data);
  }

  if (!activeProject || !activeProject.id) {
    return (
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold font-display text-brand-ink">No Project Selected</h2>
        <p className="text-xs sm:text-sm text-brand-muted max-w-md mx-auto">
          Please select or join a team project from your projects list to view its dashboard.
        </p>
        <Link
          to="/projects"
          className="inline-block px-5 py-2.5 text-xs font-bold text-brand-ink bg-primary-cta hover:bg-primary-cta-hover border border-brand-ink rounded-full shadow-btn active:translate-y-0.5 transition-all"
        >
          &larr; Go to Projects
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
      {/* Project Header Banner & Metrics */}
      <section className="bg-surface border border-warm-border rounded-3xl p-5 sm:p-7 shadow-card transition-all">
        <ProjectHeader
          onLogContribution={() => setIsLogModalOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
        <ProjectMetrics
          totalHours={totalHours}
          claimsCount={claimsCount}
          acknowledgedCount={acknowledgedCount}
          disputesCount={disputesCount}
          onOpenDisputes={() => setIsDisputesListOpen(true)}
        />
        <TeamRoster onOpenSettings={() => setIsSettingsOpen(true)} />
      </section>

      {/* Two-Column Grid: Tasks & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
        <TaskList
          tasks={tasks}
          onStatusChange={handleTaskStatusChange}
        />
        <ContributionClaimsList
          claims={claims}
          onAcknowledge={handleAcknowledgeClaim}
          onFlag={handleFlagClaim}
          onUndoReview={handleUndoReview}
          onInitiateDispute={handleInitiateDispute}
          activeDisputeClaimIds={activeDisputeClaimIds}
        />
      </div>

      {/* Log Contribution Modal */}
      <LogContributionModal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        onSubmit={handleNewClaim}
        tasks={tasks}
      />

      {/* Project Setup & Team Modal */}
      <ProjectSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* Submit Dispute Modal */}
      <SubmitDisputeModal
        isOpen={isSubmitDisputeOpen}
        onClose={() => {
          setIsSubmitDisputeOpen(false);
          setSelectedDisputeClaim(null);
        }}
        claim={selectedDisputeClaim}
        onSubmit={handleSubmitDispute}
      />

      {/* View Disputes Modal */}
      <StudentDisputesModal
        isOpen={isDisputesListOpen}
        onClose={() => setIsDisputesListOpen(false)}
        disputes={disputes}
        currentUserId={user?.id}
      />
    </main>
  );
}
