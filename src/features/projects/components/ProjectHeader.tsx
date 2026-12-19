import { Link } from 'react-router-dom';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { useProject } from '../context/ProjectContext';
import { useAuth } from '../../auth/context/AuthContext';

interface ProjectHeaderProps {
  onLogContribution?: () => void;
  onOpenSettings?: () => void;
}

export function ProjectHeader({ onLogContribution, onOpenSettings }: ProjectHeaderProps) {
  const { activeProject } = useProject();

  const courseDisplay = activeProject?.course || 'Course: CS 440 (Distributed Systems)';
  const nameDisplay = activeProject?.name || 'Distributed Database Sharding Engine';
  const descDisplay =
    activeProject?.description ||
    'Developing a fault-tolerant multi-node sharding system with Raft consensus and automated partition rebalancing.';
  const codeDisplay = activeProject?.invitationCode || 'RAFT-440';

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 border-b border-warm-border/60 pb-6">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-brand-muted">
          <Link
            to="/projects"
            className="text-brand-ink hover:text-brand-muted font-semibold underline underline-offset-2 flex items-center gap-1 transition-colors"
          >
            <span>&larr;</span> Switch Project
          </Link>
          <span className="text-warm-border font-bold">•</span>
          <span>Course: {courseDisplay.replace(/^Course:\s*/i, '')}</span>
          <span className="text-warm-border font-bold">•</span>
          <StatusBadge label="Project Active" variant="success" size="xs" />
          <span className="text-warm-border font-bold">•</span>
          <span className="font-mono text-[11px] bg-canvas text-brand-ink font-semibold px-2.5 py-0.5 rounded-full border border-warm-border">
            Code: {codeDisplay}
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-brand-ink font-display tracking-tight">
          {nameDisplay}
        </h2>
        <p className="text-xs sm:text-sm text-brand-muted max-w-3xl leading-relaxed">
          {descDisplay}
        </p>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto shrink-0">
        <button
          type="button"
          onClick={onLogContribution}
          className="w-full sm:w-auto px-5 py-2.5 bg-primary-cta text-brand-ink text-xs sm:text-sm font-bold border border-brand-ink rounded-full hover:bg-primary-cta-hover active:bg-primary-cta-active shadow-btn active:translate-y-0.5 transition-all text-center cursor-pointer"
        >
          + Log Contribution
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className="w-full sm:w-auto px-4 py-2.5 bg-surface text-brand-ink border border-warm-border text-xs sm:text-sm font-semibold rounded-full hover:bg-canvas transition-colors text-center cursor-pointer shadow-2xs"
        >
          Project Setup &amp; Team
        </button>
      </div>
    </div>
  );
}

export function TeamRoster({ onOpenSettings }: { onOpenSettings?: () => void }) {
  const { activeProject } = useProject();
  const { user } = useAuth();
  const currentUserId = user?.id || 'user-alex-rivera';

  return (
    <div className="mt-5 pt-4 border-t border-warm-border/60 flex flex-wrap items-center justify-between gap-2.5 text-xs text-brand-muted">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-bold text-brand-ink">
          Team Members ({activeProject?.members?.length || 0}):
        </span>
        {(activeProject?.members || []).map((member) => (
          <span
            key={member.id}
            className="bg-canvas px-3 py-1 rounded-full border border-warm-border inline-flex items-center gap-1.5 shadow-2xs"
          >
            <span
              className={
                member.userId === currentUserId
                  ? 'font-bold text-brand-ink'
                  : 'text-brand-ink/80 font-medium'
              }
            >
              {member.name} {member.userId === currentUserId ? '(You)' : ''}
            </span>
            {member.role === 'owner' && (
              <span className="text-[10px] bg-accent-lime/40 text-brand-ink px-1.5 py-0.2 rounded-full border border-accent-lime font-bold uppercase tracking-wider">
                Owner
              </span>
            )}
          </span>
        ))}
      </div>
      {onOpenSettings && (
        <button
          type="button"
          onClick={onOpenSettings}
          className="text-xs text-brand-ink hover:text-brand-muted font-bold underline underline-offset-2 cursor-pointer transition-colors"
        >
          Manage Team &amp; Code &rarr;
        </button>
      )}
    </div>
  );
}
