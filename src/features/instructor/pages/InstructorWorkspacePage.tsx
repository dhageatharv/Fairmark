import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext';
import { useProject } from '../../projects/context/ProjectContext';
import {
  Dispute,
  DisputeDecisionType,
} from '../../disputes/models/dispute';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { FairmarkLogo } from '../../../components/common/FairmarkLogo';
import { InstructorReportView } from '../components/InstructorReportView';

export function InstructorWorkspacePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const {
    activeProject,
    allDiscoverableProjects,
    projects,
    selectProject,
    recordInstructorDecision,
  } = useProject();

  const [activeTab, setActiveTab] = useState<'disputes' | 'report'>('disputes');
  const [disputeFilter, setDisputeFilter] = useState<'all' | 'open' | 'resolved'>('all');

  // Adjudication state for the selected dispute being actively reviewed
  const [adjudicatingDisputeId, setAdjudicatingDisputeId] = useState<string | null>(null);
  const [decisionType, setDecisionType] = useState<DisputeDecisionType>('upheld');
  const [rationale, setRationale] = useState('');
  const [adjudicateError, setAdjudicateError] = useState('');
  const [adjudicateSuccess, setAdjudicateSuccess] = useState('');

  const instructorName = user?.name || 'Prof. Davis';

  function handleSignOut() {
    logout();
    navigate('/');
  }

  const projectDisputes = activeProject?.disputes || [];
  const filteredDisputes = projectDisputes.filter((d) => {
    if (disputeFilter === 'open') return d.status !== 'resolved';
    if (disputeFilter === 'resolved') return d.status === 'resolved';
    return true;
  });

  const openDisputesCount = projectDisputes.filter((d) => d.status !== 'resolved').length;

  function handleStartAdjudicate(dispute: Dispute) {
    setAdjudicatingDisputeId(dispute.id);
    setDecisionType(dispute.decision?.decision || 'upheld');
    setRationale(dispute.decision?.rationale || '');
    setAdjudicateError('');
    setAdjudicateSuccess('');
  }

  function handleCancelAdjudicate() {
    setAdjudicatingDisputeId(null);
    setRationale('');
    setAdjudicateError('');
    setAdjudicateSuccess('');
  }

  function handleSubmitDecision(disputeId: string) {
    if (rationale.trim().length < 10) {
      setAdjudicateError('A written rationale of at least 10 characters is required for audit compliance.');
      return;
    }

    if (!activeProject) {
      setAdjudicateError('No active project selected.');
      return;
    }

    const result = recordInstructorDecision(
      activeProject.id,
      disputeId,
      decisionType,
      rationale.trim()
    );

    const onDone = (success: boolean, error?: string) => {
      if (!success) {
        setAdjudicateError(error || 'Failed to record decision.');
        return;
      }

      setAdjudicateSuccess('Instructor decision successfully recorded to append-only audit trail.');
      setAdjudicatingDisputeId(null);
      setRationale('');
      setAdjudicateError('');
    };

    if (result instanceof Promise) {
      result
        .then((r) => onDone(r.success, r.error))
        .catch((err: unknown) => {
          const msg = err instanceof Error ? err.message : 'Failed to record decision.';
          onDone(false, msg);
        });
      return;
    }

    onDone(result.success, result.error);
  }

  return (
    <div className="min-h-screen bg-canvas text-brand-ink flex flex-col justify-between font-sans">
      {/* Top Bar */}
      <header className="bg-canvas/90 backdrop-blur-md border-b border-brand-border sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Link to="/" className="inline-flex items-center hover:opacity-90 transition-opacity shrink-0">
              <FairmarkLogo className="h-10 sm:h-12 w-auto" />
            </Link>
            <span className="text-[10px] sm:text-xs font-semibold tracking-wide uppercase text-brand-muted bg-surface-tint px-2.5 py-0.5 rounded-full border border-brand-border hidden sm:inline">
              Instructor Portal
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-brand-ink">{instructorName}</div>
              <div className="text-[11px] text-brand-muted">Instructor Role · Adjudicator</div>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary-cta/25 text-brand-ink font-bold flex items-center justify-center text-xs border border-brand-ink/20 shrink-0 font-mono hidden sm:flex">
              {instructorName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .substring(0, 2)
                .toUpperCase() || 'ID'}
            </div>
            <Link
              to="/profile"
              className="text-xs text-brand-ink hover:text-brand-muted font-semibold px-3 py-1 bg-surface border border-warm-border rounded-full hover:bg-canvas transition-colors cursor-pointer hidden md:inline shadow-2xs"
            >
              Profile
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="text-xs text-brand-muted hover:text-brand-ink underline font-medium cursor-pointer transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6 flex-1 w-full">

        {/* Project Selector Bar */}
        <div className="bg-surface border border-warm-border rounded-3xl p-5 sm:p-7 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
              Active Evaluation Project
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-brand-ink font-display tracking-tight">
              {activeProject?.name || 'Select a Project'}
            </h1>
            <div className="text-xs text-brand-muted flex flex-wrap items-center gap-2">
              <span>Course: <strong className="text-brand-ink font-semibold">{activeProject?.course}</strong></span>
              <span className="text-warm-border font-bold">•</span>
              <span>Invite Code: <strong className="font-mono bg-canvas text-brand-ink px-2.5 py-0.5 rounded-full border border-warm-border font-bold text-[11px]">{activeProject?.invitationCode}</strong></span>
              <span className="text-warm-border font-bold">•</span>
              <span>Team: <strong className="text-brand-ink font-semibold">{activeProject?.members.length} members</strong></span>
            </div>
          </div>

          {/* Project Switcher Select */}
          <div className="shrink-0 flex items-center gap-2.5">
            <label htmlFor="instructor-project-select" className="text-xs font-bold text-brand-ink whitespace-nowrap">
              Switch Project:
            </label>
            <select
              id="instructor-project-select"
              value={activeProject?.id || ''}
              onChange={(e) => selectProject(e.target.value)}
              className="px-3.5 py-2 text-xs font-semibold border border-warm-border rounded-xl bg-canvas/40 text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-ink/20 cursor-pointer transition-colors"
            >
              {(allDiscoverableProjects.length > 0 ? allDiscoverableProjects : projects).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.invitationCode})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2.5 border-b border-warm-border/60 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('disputes')}
            className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'disputes'
                ? 'bg-primary-cta text-brand-ink border border-primary-cta shadow-btn'
                : 'text-brand-muted hover:text-brand-ink bg-surface border border-warm-border hover:bg-canvas'
            }`}
          >
            <span>⚖ Disputes &amp; Appeals Queue</span>
            {openDisputesCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-accent-lime text-brand-ink font-extrabold border border-accent-lime/60">
                {openDisputesCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('report')}
            className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'report'
                ? 'bg-primary-cta text-brand-ink border border-primary-cta shadow-btn'
                : 'text-brand-muted hover:text-brand-ink bg-surface border border-warm-border hover:bg-canvas'
            }`}
          >
            <span>📊 Fairmark Report &amp; CSV</span>
          </button>
        </div>

        {adjudicateSuccess && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 font-bold flex items-center justify-between shadow-2xs">
            <span>{adjudicateSuccess}</span>
            <button
              type="button"
              onClick={() => setAdjudicateSuccess('')}
              className="text-emerald-700 hover:text-emerald-950 font-bold ml-2 text-base"
            >
              &times;
            </button>
          </div>
        )}

        {/* Tab 1: Disputes Queue */}
        {activeTab === 'disputes' && (
          <div className="space-y-4">
            {/* Filter Toggle */}
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center p-1 bg-surface-tint rounded-full border border-warm-border text-xs">
                <button
                  type="button"
                  onClick={() => setDisputeFilter('all')}
                  className={`px-3 py-1 rounded-full transition-all cursor-pointer text-xs ${
                    disputeFilter === 'all'
                      ? 'bg-surface text-brand-ink shadow-2xs font-bold border border-warm-border/60'
                      : 'text-brand-muted hover:text-brand-ink font-semibold'
                  }`}
                >
                  All ({projectDisputes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setDisputeFilter('open')}
                  className={`px-3 py-1 rounded-full transition-all cursor-pointer text-xs ${
                    disputeFilter === 'open'
                      ? 'bg-surface text-brand-ink shadow-2xs font-bold border border-warm-border/60'
                      : 'text-brand-muted hover:text-brand-ink font-semibold'
                  }`}
                >
                  Open / Pending ({openDisputesCount})
                </button>
                <button
                  type="button"
                  onClick={() => setDisputeFilter('resolved')}
                  className={`px-3 py-1 rounded-full transition-all cursor-pointer text-xs ${
                    disputeFilter === 'resolved'
                      ? 'bg-surface text-brand-ink shadow-2xs font-bold border border-warm-border/60'
                      : 'text-brand-muted hover:text-brand-ink font-semibold'
                  }`}
                >
                  Resolved ({projectDisputes.length - openDisputesCount})
                </button>
              </div>

              <span className="text-xs text-brand-muted font-mono">
                {filteredDisputes.length} {filteredDisputes.length === 1 ? 'dispute' : 'disputes'} listed
              </span>
            </div>

            {filteredDisputes.length === 0 ? (
              <div className="bg-surface border-2 border-warm-border border-dashed rounded-3xl p-10 text-center space-y-2">
                <div className="text-2xl">⚖️</div>
                <h3 className="font-bold text-brand-ink text-sm sm:text-base font-display">
                  No disputes match the current filter
                </h3>
                <p className="text-xs text-brand-muted max-w-sm mx-auto leading-relaxed">
                  When students file disputes or appeals regarding peer reviews or claims, they will appear here for review.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredDisputes.map((dispute) => {
                  const relatedClaim = activeProject?.claims.find((c) => c.id === dispute.claimId);
                  const isAdjudicating = adjudicatingDisputeId === dispute.id;

                  return (
                    <article
                      key={dispute.id}
                      className="bg-surface border border-warm-border rounded-3xl p-5 sm:p-6 space-y-4 shadow-card hover:border-brand-ink/20 transition-all"
                    >
                      {/* Dispute Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-warm-border/60 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm sm:text-base font-bold text-brand-ink font-display">
                              Dispute #{dispute.id.slice(-6)}: {dispute.claimTitle}
                            </span>
                            {dispute.isSampleDispute && (
                              <span className="text-[10px] bg-accent-lime/40 text-brand-ink px-2.5 py-0.5 rounded-full border border-accent-lime font-bold uppercase tracking-wider">
                                Demo Sample Dispute
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-brand-muted flex flex-wrap items-center gap-2 mt-1">
                            <span>Category: <strong className="text-brand-ink capitalize font-semibold">{dispute.category.replace(/_/g, ' ')}</strong></span>
                            <span className="text-warm-border font-bold">•</span>
                            <span>Submitted by: <strong className="text-brand-ink font-semibold">{dispute.submittedByUserName}</strong> ({dispute.submittedByUserEmail})</span>
                            <span className="text-warm-border font-bold">•</span>
                            <span>{dispute.createdAt}</span>
                          </div>
                        </div>

                        <StatusBadge
                          label={
                            dispute.status === 'resolved'
                              ? 'Resolved'
                              : dispute.status === 'under_review'
                              ? 'Under Review'
                              : 'Open for Adjudication'
                          }
                          variant={
                            dispute.status === 'resolved'
                              ? 'success'
                              : dispute.status === 'under_review'
                              ? 'info'
                              : 'warning'
                          }
                          size="xs"
                        />
                      </div>

                      {/* Related Claim Inspection Box */}
                      {relatedClaim && (
                        <div className="bg-canvas/70 border border-warm-border rounded-2xl p-4 text-xs space-y-2 shadow-2xs">
                          <div className="text-[11px] font-bold text-brand-muted uppercase tracking-wider">
                            Inspect Related Claim &amp; Peer Context
                          </div>
                          <div className="font-bold text-brand-ink text-sm sm:text-base">{relatedClaim.title}</div>
                          <p className="text-brand-muted text-xs leading-relaxed">
                            {relatedClaim.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 pt-2 text-xs text-brand-muted border-t border-warm-border/60">
                            <span>Author: <strong className="text-brand-ink font-semibold">{relatedClaim.author}</strong></span>
                            <span className="text-warm-border font-bold">•</span>
                            <span>Hours: <strong className="text-brand-ink font-mono font-semibold">{relatedClaim.selfReportedHours} hrs</strong> (unverified estimate)</span>
                            <span className="text-warm-border font-bold">•</span>
                            <span>
                              Evidence:{' '}
                              <strong className="text-brand-ink font-mono font-semibold">
                                {relatedClaim.evidenceType} ({relatedClaim.evidenceValue || 'none'})
                              </strong>
                            </span>
                            <span className="text-warm-border font-bold">•</span>
                            <span>Status: <strong className="text-brand-ink font-semibold">{relatedClaim.status}</strong></span>
                          </div>
                          {relatedClaim.flagReason && (
                            <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-amber-900 text-xs">
                              Peer flag reason: &quot;{relatedClaim.flagReason}&quot;
                            </div>
                          )}
                        </div>
                      )}

                      {/* Submitter's Stated Justification */}
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                          Student&apos;s Stated Reason for Appeal / Dispute
                        </div>
                        <p className="p-3.5 bg-canvas/40 border border-warm-border rounded-xl text-xs text-brand-ink leading-relaxed font-normal">
                          &quot;{dispute.explanation}&quot;
                        </p>
                      </div>

                      {/* Instructor Decision (if already recorded) */}
                      {dispute.decision && !isAdjudicating && (
                        <div className="p-5 bg-emerald-50/80 border border-emerald-200/90 rounded-2xl space-y-2.5 text-xs text-emerald-950 shadow-2xs">
                          <div className="flex items-center justify-between">
                            <div className="font-bold text-emerald-950 flex items-center gap-1.5 text-xs sm:text-sm">
                              <span>🎓</span>
                              <span>Recorded Decision: <strong className="uppercase">{dispute.decision.decision.replace(/_/g, ' ')}</strong></span>
                            </div>
                            <span className="text-[11px] text-emerald-800 font-mono">
                              Decided on {dispute.decision.decidedAt}
                            </span>
                          </div>
                          <div className="text-emerald-900 text-xs leading-relaxed">
                            <strong>Rationale from {dispute.decision.instructorName}:</strong> &quot;{dispute.decision.rationale}&quot;
                          </div>
                          <div className="pt-2.5 border-t border-emerald-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <span className="text-[11px] text-emerald-800 italic">
                              Need to re-evaluate? Reconsidering records a new audit entry without erasing previous rulings.
                            </span>
                            <button
                              type="button"
                              onClick={() => handleStartAdjudicate(dispute)}
                              className="px-4 py-1.5 bg-surface text-brand-ink border border-warm-border rounded-full font-bold text-xs hover:bg-canvas cursor-pointer shadow-2xs transition-colors shrink-0"
                            >
                              Reconsider Decision
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Adjudication Form (when open or reconsidering) */}
                      {isAdjudicating ? (
                        <div className="p-5 sm:p-6 bg-canvas/60 border-2 border-primary-cta/60 rounded-3xl space-y-4 text-xs shadow-card animate-in fade-in duration-150">
                          <div className="font-bold text-brand-ink text-sm sm:text-base font-display flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                            <span>Adjudicate Dispute #{dispute.id.slice(-6)}</span>
                            <span className="text-xs font-normal text-brand-muted">
                              Mandatory written rationale recorded to append-only log
                            </span>
                          </div>

                          {/* Decision Selection */}
                          <div>
                            <label className="block font-bold text-brand-ink mb-1.5 text-xs">
                              Select Adjudication Ruling <span className="text-rose-500">*</span>
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                              <label className={`p-3 rounded-2xl border cursor-pointer flex flex-col gap-1 transition-all ${decisionType === 'upheld' ? 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-2xs font-semibold' : 'bg-surface border-warm-border text-brand-ink hover:bg-canvas'}`}>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="radio"
                                    name={`decision-${dispute.id}`}
                                    value="upheld"
                                    checked={decisionType === 'upheld'}
                                    onChange={() => setDecisionType('upheld')}
                                    className="accent-brand-ink"
                                  />
                                  <span className="font-bold text-xs">Upheld</span>
                                </div>
                                <span className="text-[11px] text-brand-muted ml-5">
                                  Validates claim &amp; clears peer flag
                                </span>
                              </label>

                              <label className={`p-3 rounded-2xl border cursor-pointer flex flex-col gap-1 transition-all ${decisionType === 'resolved_with_notes' ? 'bg-primary-cta/20 border-primary-cta text-brand-ink shadow-2xs font-semibold' : 'bg-surface border-warm-border text-brand-ink hover:bg-canvas'}`}>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="radio"
                                    name={`decision-${dispute.id}`}
                                    value="resolved_with_notes"
                                    checked={decisionType === 'resolved_with_notes'}
                                    onChange={() => setDecisionType('resolved_with_notes')}
                                    className="accent-brand-ink"
                                  />
                                  <span className="font-bold text-xs">Mediation Notes</span>
                                </div>
                                <span className="text-[11px] text-brand-muted ml-5">
                                  Resolves with pedagogical guidance
                                </span>
                              </label>

                              <label className={`p-3 rounded-2xl border cursor-pointer flex flex-col gap-1 transition-all ${decisionType === 'dismissed' ? 'bg-rose-50 border-rose-300 text-rose-950 shadow-2xs font-semibold' : 'bg-surface border-warm-border text-brand-ink hover:bg-canvas'}`}>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="radio"
                                    name={`decision-${dispute.id}`}
                                    value="dismissed"
                                    checked={decisionType === 'dismissed'}
                                    onChange={() => setDecisionType('dismissed')}
                                    className="accent-brand-ink"
                                  />
                                  <span className="font-bold text-xs">Dismissed</span>
                                </div>
                                <span className="text-[11px] text-brand-muted ml-5">
                                  Maintains peer assessment
                                </span>
                              </label>
                            </div>
                          </div>

                          {/* Written Rationale */}
                          <div>
                            <label htmlFor={`rationale-${dispute.id}`} className="block font-bold text-brand-ink mb-1.5 text-xs">
                              Instructor Written Rationale <span className="text-rose-500">*</span>
                            </label>
                            <textarea
                              id={`rationale-${dispute.id}`}
                              rows={3}
                              value={rationale}
                              onChange={(e) => {
                                setRationale(e.target.value);
                                if (adjudicateError) setAdjudicateError('');
                              }}
                              placeholder="Detail the rationale for this mediation ruling. Explain pedagogical expectations and next steps..."
                              className="w-full px-3.5 py-2.5 text-xs border border-warm-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-ink/20 bg-surface text-brand-ink transition-colors"
                            />
                            <p className="text-[11px] text-brand-muted mt-1.5 leading-relaxed">
                              Minimum 10 characters. This explanation is visible to team members and permanently recorded in the audit trail.
                            </p>
                          </div>

                          {adjudicateError && (
                            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold">
                              {adjudicateError}
                            </div>
                          )}

                          <div className="flex items-center justify-end gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={handleCancelAdjudicate}
                              className="px-4 py-2 bg-surface text-brand-ink border border-warm-border hover:bg-canvas rounded-full font-semibold cursor-pointer shadow-2xs transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSubmitDecision(dispute.id)}
                              className="px-5 py-2 bg-primary-cta hover:bg-primary-cta-hover active:bg-primary-cta-active border border-brand-ink text-brand-ink rounded-full font-bold shadow-btn active:translate-y-0.5 cursor-pointer transition-all"
                            >
                              Confirm &amp; Record Decision
                            </button>
                          </div>
                        </div>
                      ) : (
                        !dispute.decision && (
                          <div className="flex items-center justify-end pt-1">
                            <button
                              type="button"
                              onClick={() => handleStartAdjudicate(dispute)}
                              className="px-5 py-2 bg-primary-cta hover:bg-primary-cta-hover active:bg-primary-cta-active border border-brand-ink text-brand-ink rounded-full font-bold shadow-btn active:translate-y-0.5 text-xs cursor-pointer flex items-center gap-1.5 transition-all"
                            >
                              <span>⚖</span>
                              <span>Adjudicate Dispute</span>
                            </button>
                          </div>
                        )
                      )}

                      {/* Append-Only History Log */}
                      <div className="pt-3 border-t border-warm-border/60">
                        <details className="text-xs text-brand-muted">
                          <summary className="cursor-pointer font-bold hover:text-brand-ink transition-colors">
                            Permanent Audit Trail Log ({dispute.history.length} {dispute.history.length === 1 ? 'event' : 'events'})
                          </summary>
                          <ul className="mt-2.5 space-y-1.5 pl-3 border-l-2 border-warm-border">
                            {dispute.history.map((entry) => (
                              <li key={entry.id} className="text-xs leading-relaxed">
                                <span className="font-mono text-[11px] text-brand-muted mr-1.5">
                                  {entry.timestamp}
                                </span>
                                <strong className="text-brand-ink font-semibold">{entry.actorName}</strong> ({entry.actorRole}):{' '}
                                <span className="text-brand-muted">{entry.notes || entry.action}</span>
                              </li>
                            ))}
                          </ul>
                        </details>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Project Contribution Report */}
        {activeTab === 'report' && activeProject && (
          <InstructorReportView project={activeProject} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-transparent border-t border-warm-border/60 py-6 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-brand-muted">
          <FairmarkLogo className="h-8 sm:h-9 w-auto" />
          <span>Instructor Workspace &middot; Verified Evaluation Engine</span>
        </div>
      </footer>
    </div>
  );
}
