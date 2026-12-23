import { useState } from 'react';
import { StatusBadge } from '../../../components/common/StatusBadge';

export interface ContributionClaimData {
  id: string;
  author: string;
  isYou: boolean;
  authorColor: string;
  title: string;
  description: string;
  status: string;
  statusVariant: 'info' | 'warning' | 'success' | 'neutral';
  evidenceType: 'file' | 'link' | 'none';
  evidenceValue?: string;
  evidenceSize?: string;
  selfReportedHours: number;
  loggedDate: string;
  taskTitle: string;
  taskId?: string;
  authorId?: string;
  userReview?: 'none' | 'acknowledged' | 'flagged';
  flagReason?: string;
  flagReasons?: string[];
}

export const INITIAL_MOCK_CLAIMS: ContributionClaimData[] = [
  {
    id: 'claim-1',
    author: 'Alex Rivera (You)',
    isYou: true,
    authorColor: 'text-blue-700',
    title: 'Drafted Raft leader election logic & candidate state transitions',
    description:
      'Implemented candidate role transition logic when heartbeat expires. Handled vote requests, term increments, and split-vote backoff randomization.',
    status: 'Peer Acknowledged',
    statusVariant: 'info',
    evidenceType: 'file',
    evidenceValue: 'raft_leader_election.ts',
    evidenceSize: '14.2 KB',
    selfReportedHours: 4.5,
    loggedDate: 'Logged Oct 21, 2026',
    taskTitle: 'Raft consensus heartbeat',
    userReview: 'none',
  },
  {
    id: 'claim-2',
    author: 'Jordan Lee',
    isYou: false,
    authorColor: 'text-purple-700',
    title: 'Configured automated GitHub Actions CI matrix',
    description:
      'Created YAML workflow running TypeScript checks, Vitest coverage, and containerized node build matrix across Node 18, 20, and 22.',
    status: 'Awaiting Peer Review',
    statusVariant: 'warning',
    evidenceType: 'link',
    evidenceValue: 'github.com/fictional-org/raft/pull/12',
    selfReportedHours: 3.0,
    loggedDate: 'Logged Oct 20, 2026',
    taskTitle: 'Write unit tests',
    userReview: 'none',
  },
  {
    id: 'claim-3',
    author: 'Sam Chen',
    isYou: false,
    authorColor: 'text-emerald-700',
    title: 'In-person whiteboard architecture & protocol state diagramming',
    description:
      'Collaborated on whiteboard session in campus library outlining term transitions, leader leases, and client retry protocol.',
    status: 'Peer Acknowledged',
    statusVariant: 'info',
    evidenceType: 'none',
    selfReportedHours: 2.0,
    loggedDate: 'Logged Oct 19, 2026',
    taskTitle: 'Setup benchmark test harness',
    userReview: 'acknowledged',
  },
];

interface ContributionClaimsListProps {
  claims?: ContributionClaimData[];
  onAcknowledge?: (claimId: string) => void;
  onFlag?: (claimId: string, reason: string) => void;
  onUndoReview?: (claimId: string) => void;
  onInitiateDispute?: (claim: ContributionClaimData) => void;
  activeDisputeClaimIds?: string[];
}

export function ContributionClaimsList({
  claims = INITIAL_MOCK_CLAIMS,
  onAcknowledge,
  onFlag,
  onUndoReview,
  onInitiateDispute,
  activeDisputeClaimIds = [],
}: ContributionClaimsListProps) {
  const [flaggingClaimId, setFlaggingClaimId] = useState<string | null>(null);
  const [flagReasonInput, setFlagReasonInput] = useState('');
  const [flagError, setFlagError] = useState('');

  function handleConfirmFlag(claimId: string) {
    const trimmed = flagReasonInput.trim();
    if (!trimmed) {
      setFlagError('A reason is required to flag for clarification.');
      return;
    }
    if (trimmed.length < 3) {
      setFlagError('Please enter a flag reason of at least 3 characters.');
      return;
    }
    onFlag?.(claimId, trimmed);
    setFlaggingClaimId(null);
    setFlagReasonInput('');
    setFlagError('');
  }

  return (
    <section className="lg:col-span-2 space-y-3.5 sm:space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg sm:text-xl font-bold font-display text-brand-ink">
            Recent Contribution Claims
          </h3>
          <p className="text-xs text-brand-muted">
            Discrete work logged by team members with supporting evidence.
          </p>
        </div>
        <span className="text-xs text-brand-muted font-mono bg-surface-tint px-2.5 py-1 rounded-full border border-warm-border shrink-0">
          {claims.length} {claims.length === 1 ? 'record' : 'records'}
        </span>
      </div>

      <div className="space-y-3 sm:space-y-4">
        {claims.length === 0 ? (
          <div className="bg-surface border-2 border-warm-border border-dashed rounded-2xl p-8 text-center text-xs text-brand-muted space-y-2">
            <div className="text-xl">📝</div>
            <p className="font-bold text-brand-ink">No contribution claims logged yet</p>
            <p className="text-[11px] text-brand-muted max-w-sm mx-auto leading-relaxed">
              Team members have not logged any work for this project yet. Use &quot;+ Log Contribution&quot; above to record your first claim.
            </p>
          </div>
        ) : (
          claims.map((claim) => (
          <article
            key={claim.id}
            className="bg-surface border border-warm-border rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-card hover:border-brand-ink/20 transition-all"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
              <div>
                <span className={`text-xs font-bold tracking-wide uppercase ${claim.authorColor}`}>
                  {claim.author}
                </span>
                <h4 className="text-sm sm:text-base font-bold text-brand-ink">
                  {claim.title}
                </h4>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {activeDisputeClaimIds.includes(claim.id) && (
                  <span className="inline-flex items-center gap-1 font-bold text-amber-900 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-300 text-xs shadow-2xs">
                    ⚖ Dispute Pending
                  </span>
                )}
                <StatusBadge
                  label={
                    claim.userReview === 'flagged'
                      ? 'Flagged for Clarification'
                      : claim.userReview === 'acknowledged'
                      ? 'Peer Acknowledged'
                      : claim.status
                  }
                  variant={
                    claim.userReview === 'flagged'
                      ? 'warning'
                      : claim.userReview === 'acknowledged'
                      ? 'info'
                      : claim.statusVariant
                  }
                  size="xs"
                />
              </div>
            </div>

            <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
              {claim.description}
            </p>

            {/* Evidence Rendering */}
            {claim.evidenceType === 'file' && (
              <div className="bg-canvas/70 rounded-xl p-3 border border-warm-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-brand-ink font-mono min-w-0">
                  <span className="px-2 py-0.5 bg-surface border border-warm-border rounded-full text-[10px] font-bold text-brand-ink tracking-wider shrink-0 shadow-2xs">
                    FILE
                  </span>
                  <span className="truncate">
                    {claim.evidenceValue}{' '}
                    {claim.evidenceSize ? `(${claim.evidenceSize})` : ''}
                  </span>
                </div>
                <span className="text-brand-muted font-medium shrink-0">
                  Self-Reported Time:{' '}
                  <strong className="text-brand-ink font-mono">
                    {claim.selfReportedHours.toFixed(1)} hrs
                  </strong>
                </span>
              </div>
            )}

            {claim.evidenceType === 'link' && (
              <div className="bg-canvas/70 rounded-xl p-3 border border-warm-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-brand-ink font-mono min-w-0">
                  <span className="px-2 py-0.5 bg-surface border border-warm-border rounded-full text-[10px] font-bold text-brand-ink tracking-wider shrink-0 shadow-2xs">
                    LINK
                  </span>
                  <span className="text-brand-ink underline underline-offset-2 truncate break-all hover:text-brand-muted">
                    {claim.evidenceValue}
                  </span>
                </div>
                <span className="text-brand-muted font-medium shrink-0">
                  Self-Reported Time:{' '}
                  <strong className="text-brand-ink font-mono">
                    {claim.selfReportedHours.toFixed(1)} hrs
                  </strong>
                </span>
              </div>
            )}

            {claim.evidenceType === 'none' && (
              <div className="bg-amber-50/70 border border-amber-200/90 rounded-xl p-3.5 text-xs space-y-1.5">
                <div className="font-bold text-amber-950">
                  No file or external link attached
                </div>
                <p className="text-amber-900 leading-relaxed">
                  <strong>Rule Confirmation:</strong> Missing evidence does not prove
                  or disprove that work was done. Peer acknowledgment reflects team
                  confirmation only; final grading remains a human instructor
                  determination.
                </p>
                <div className="pt-1 text-amber-950 font-medium">
                  Self-Reported Time:{' '}
                  <strong className="text-amber-950 font-mono">
                    {claim.selfReportedHours.toFixed(1)} hrs
                  </strong>
                </div>
              </div>
            )}

            {/* Peer Flag Clarification Notice (visible to author, team leader, and teammates) */}
            {(() => {
              const allReasons =
                claim.flagReasons && claim.flagReasons.length > 0
                  ? claim.flagReasons
                  : claim.flagReason
                  ? [claim.flagReason]
                  : [];
              const visibleReasons =
                claim.userReview === 'flagged'
                  ? allReasons.filter((r) => r !== claim.flagReason)
                  : allReasons;

              if (visibleReasons.length === 0) return null;

              return (
                <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 text-xs space-y-1">
                  <div className="font-bold text-amber-950 flex items-center gap-1.5">
                    <span>⚑</span>
                    <span>Flag Reason (Clarification Requested)</span>
                  </div>
                  {visibleReasons.length === 1 ? (
                    <p className="text-amber-900 italic leading-relaxed">
                      &quot;{visibleReasons[0]}&quot;
                    </p>
                  ) : (
                    <ul className="list-disc list-inside space-y-0.5 text-amber-900 italic leading-relaxed">
                      {visibleReasons.map((reason, idx) => (
                        <li key={idx}>&quot;{reason}&quot;</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })()}

            {/* Peer Review Action Footer */}
            <div className="pt-3 text-xs text-brand-muted flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-t border-warm-border/60">
              <span>
                {claim.loggedDate} · Task: {claim.taskTitle}
              </span>

              {/* Action Controls */}
              <div className="flex items-center gap-2 self-start sm:self-auto">
                {claim.isYou ? (
                  <span className="text-brand-muted italic">
                    Your contribution (cannot review own work)
                  </span>
                ) : claim.userReview === 'acknowledged' ? (
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-300 text-xs shadow-2xs">
                      ✓ Acknowledged by you
                    </span>
                    <button
                      type="button"
                      onClick={() => onUndoReview?.(claim.id)}
                      className="text-brand-muted hover:text-brand-ink underline underline-offset-2 cursor-pointer text-xs font-semibold"
                    >
                      Undo
                    </button>
                  </div>
                ) : claim.userReview === 'flagged' ? (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                    <span className="inline-flex items-center gap-1 font-bold text-amber-900 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-300 text-xs shadow-2xs">
                      ⚑ Flagged for clarification
                    </span>
                    {claim.flagReason && (
                      <span className="text-brand-muted italic">
                        &quot;{claim.flagReason}&quot;
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onUndoReview?.(claim.id)}
                      className="text-brand-muted hover:text-brand-ink underline underline-offset-2 cursor-pointer text-xs font-semibold self-start sm:self-auto"
                    >
                      Remove Flag
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAcknowledge?.(claim.id)}
                      className="px-3 py-1 font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-full hover:bg-emerald-100 transition-colors cursor-pointer text-xs shadow-2xs"
                    >
                      ✓ Acknowledge
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFlaggingClaimId(
                          flaggingClaimId === claim.id ? null : claim.id
                        );
                        setFlagReasonInput('');
                        setFlagError('');
                      }}
                      className="px-3 py-1 font-bold text-amber-900 bg-amber-50 border border-amber-300 rounded-full hover:bg-amber-100 transition-colors cursor-pointer text-xs shadow-2xs"
                    >
                      ⚑ Flag
                    </button>
                  </div>
                )}

                {/* Dispute / Appeal Action */}
                <button
                  type="button"
                  onClick={() => onInitiateDispute?.(claim)}
                  className="px-3 py-1 font-bold text-brand-ink bg-surface hover:bg-canvas border border-warm-border rounded-full transition-colors cursor-pointer text-xs flex items-center gap-1.5 shrink-0 shadow-2xs"
                >
                  <span>⚖</span>
                  <span>Dispute / Appeal</span>
                </button>
              </div>
            </div>

            {/* Inline Flagging Form */}
            {flaggingClaimId === claim.id && !claim.isYou && (
              <div className="mt-3 p-3.5 bg-amber-50/80 border border-amber-200 rounded-xl text-xs space-y-2.5 animate-in fade-in duration-100">
                <div className="font-bold text-amber-950 flex items-center justify-between">
                  <span>Flag this claim for clarification:</span>
                  <span className="text-[11px] font-normal text-amber-800 italic">
                    (Request for detail — not proof of wrongdoing)
                  </span>
                </div>
                <input
                  type="text"
                  value={flagReasonInput}
                  onChange={(e) => {
                    setFlagReasonInput(e.target.value);
                    if (flagError) setFlagError('');
                  }}
                  placeholder="e.g. Please clarify which specific test suite files were configured..."
                  className="w-full px-3 py-2 text-xs bg-surface border border-warm-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-ink/20 text-brand-ink placeholder:text-brand-muted/60"
                />
                {flagError && (
                  <p className="text-rose-600 text-[11px] font-medium">{flagError}</p>
                )}
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setFlaggingClaimId(null);
                      setFlagReasonInput('');
                      setFlagError('');
                    }}
                    className="px-3 py-1.5 text-brand-muted hover:text-brand-ink bg-surface border border-warm-border rounded-full text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConfirmFlag(claim.id)}
                    className="px-4 py-1.5 text-brand-ink bg-primary-cta hover:bg-primary-cta-hover active:bg-primary-cta-active border border-brand-ink rounded-full font-bold shadow-btn active:translate-y-0.5 text-xs cursor-pointer transition-all"
                  >
                    Confirm Flag
                  </button>
                </div>
              </div>
            )}
          </article>
        ))
      )}
      </div>
    </section>
  );
}
