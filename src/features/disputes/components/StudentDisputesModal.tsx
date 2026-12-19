import { useState } from 'react';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { Dispute } from '../models/dispute';

interface StudentDisputesModalProps {
  isOpen: boolean;
  onClose: () => void;
  disputes: Dispute[];
  currentUserId?: string;
}

export function StudentDisputesModal({
  isOpen,
  onClose,
  disputes,
  currentUserId,
}: StudentDisputesModalProps) {
  const [filter, setFilter] = useState<'all' | 'open' | 'resolved'>('all');

  if (!isOpen) return null;

  const filteredDisputes = disputes.filter((d) => {
    if (filter === 'open') return d.status !== 'resolved';
    if (filter === 'resolved') return d.status === 'resolved';
    return true;
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="disputes-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-brand-ink/40 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface rounded-3xl shadow-popover border border-warm-border max-w-2xl w-full max-h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-3.5rem)] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between p-4 sm:p-5 border-b border-warm-border/60 shrink-0">
          <div>
            <div className="inline-flex items-center mb-1">
              <span className="text-[10px] font-semibold tracking-wide uppercase text-brand-muted bg-surface-tint px-2.5 py-0.5 rounded-full border border-warm-border">
                Appeals &amp; Mediation Log
              </span>
            </div>
            <h2 id="disputes-modal-title" className="text-lg sm:text-xl font-bold text-brand-ink font-display">
              Project Disputes &amp; Appeals
            </h2>
            <p className="text-xs text-brand-muted mt-0.5">
              Transparent, non-punitive audit trail of mediation requests and instructor determinations.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full border border-warm-border hover:border-brand-ink text-brand-muted hover:text-brand-ink hover:bg-canvas flex items-center justify-center text-lg leading-none transition-colors shrink-0 cursor-pointer ml-3"
          >
            &times;
          </button>
        </div>

        {/* Filter Bar */}
        <div className="px-4 sm:px-5 py-3 bg-canvas/60 border-b border-warm-border flex items-center gap-2 text-xs shrink-0">
          <span className="text-brand-muted font-bold text-[11px] uppercase tracking-wider">Filter:</span>
          {(['all', 'open', 'resolved'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 rounded-full text-xs capitalize transition-all cursor-pointer ${
                filter === tab
                  ? 'bg-surface text-brand-ink border border-warm-border/60 shadow-2xs font-bold'
                  : 'bg-canvas text-brand-muted border border-warm-border hover:text-brand-ink font-semibold'
              }`}
            >
              {tab}
            </button>
          ))}
          <span className="ml-auto text-[11px] text-brand-muted font-mono">
            {filteredDisputes.length} {filteredDisputes.length === 1 ? 'record' : 'records'}
          </span>
        </div>

        {/* Scrollable Disputes List */}
        <div className="p-4 sm:p-5 space-y-3.5 overflow-y-auto flex-1">
          {filteredDisputes.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <div className="text-2xl">⚖️</div>
              <p className="font-bold text-brand-ink text-sm">
                No disputes or appeals logged
              </p>
              <p className="text-brand-muted max-w-sm mx-auto text-xs leading-relaxed">
                Any member can file a dispute or appeal directly from a contribution claim card using the &quot;⚖ Dispute / Appeal&quot; button.
              </p>
            </div>
          ) : (
            filteredDisputes.map((dispute) => {
              const isMine = currentUserId && dispute.submittedByUserId === currentUserId;
              const categoryLabel =
                dispute.category === 'flag_appeal'
                  ? 'Peer Flag Contest'
                  : dispute.category === 'attribution_dispute'
                  ? 'Attribution Disagreement'
                  : 'Scope Clarification';

              return (
                <article
                  key={dispute.id}
                  className="bg-surface border border-warm-border rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-card hover:border-brand-ink/20 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-warm-border/60 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-brand-ink text-sm sm:text-base">
                          {dispute.claimTitle}
                        </span>
                        {dispute.isSampleDispute && (
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-accent-lime/40 text-brand-ink px-2.5 py-0.5 rounded-full border border-accent-lime">
                            Demo Sample
                          </span>
                        )}
                      </div>
                      <div className="text-brand-muted text-xs mt-1 flex flex-wrap items-center gap-2">
                        <span>Claim Author: <strong className="text-brand-ink font-semibold">{dispute.claimAuthor}</strong></span>
                        <span className="text-warm-border font-bold">•</span>
                        <span>
                          Filed by:{' '}
                          <strong className={isMine ? 'text-brand-ink font-bold' : 'text-brand-ink font-semibold'}>
                            {dispute.submittedByUserName} {isMine ? '(You)' : ''}
                          </strong>
                        </span>
                        <span className="text-warm-border font-bold">•</span>
                        <span>{dispute.createdAt}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-canvas text-brand-ink border border-warm-border">
                        {categoryLabel}
                      </span>
                      <StatusBadge
                        label={
                          dispute.status === 'resolved'
                            ? 'Resolved by Instructor'
                            : dispute.status === 'under_review'
                            ? 'Under Review'
                            : 'Open (Awaiting Review)'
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
                  </div>

                  {/* Student's Stated Explanation */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-brand-muted uppercase tracking-wider">
                      Submitter Justification:
                    </span>
                    <p className="text-brand-ink bg-canvas/70 p-3.5 rounded-xl border border-warm-border leading-relaxed text-xs">
                      &quot;{dispute.explanation}&quot;
                    </p>
                  </div>

                  {/* Instructor Decision (if resolved) */}
                  {dispute.decision && (
                    <div className="p-4 bg-emerald-50/80 border border-emerald-200/90 rounded-2xl space-y-2 text-emerald-950 shadow-2xs">
                      <div className="flex items-center justify-between">
                        <div className="font-bold text-emerald-950 flex items-center gap-1.5 text-xs">
                          <span>🎓</span>
                          <span>Instructor Decision: <strong className="uppercase">{dispute.decision.decision.replace(/_/g, ' ')}</strong></span>
                        </div>
                        <span className="text-[11px] text-emerald-800 font-mono">
                          {dispute.decision.decidedAt}
                        </span>
                      </div>
                      <p className="text-xs text-emerald-900 leading-relaxed">
                        Rationale: {dispute.decision.rationale}
                      </p>
                      <div className="text-[11px] text-emerald-800 font-medium">
                        Adjudicated by: {dispute.decision.instructorName}
                      </div>
                    </div>
                  )}

                  {/* Append-only history summary */}
                  <div className="pt-2 border-t border-warm-border/60">
                    <details className="text-xs text-brand-muted">
                      <summary className="cursor-pointer hover:text-brand-ink font-semibold">
                        Audit Log ({dispute.history.length} {dispute.history.length === 1 ? 'event' : 'events'})
                      </summary>
                      <ul className="mt-2.5 space-y-1.5 pl-3 border-l-2 border-warm-border">
                        {dispute.history.map((entry) => (
                          <li key={entry.id} className="text-xs leading-relaxed">
                            <span className="font-mono text-[11px] text-brand-muted">
                              {entry.timestamp}
                            </span>{' '}
                            <strong className="text-brand-ink">{entry.actorName}</strong> ({entry.actorRole}):{' '}
                            <span className="text-brand-muted">{entry.notes || entry.action}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-canvas/40 border-t border-warm-border/60 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-brand-muted italic">
            All records in prototype mode are temporary mock data.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-brand-ink bg-surface border border-warm-border hover:bg-canvas rounded-full transition-all cursor-pointer shadow-2xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
