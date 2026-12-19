import { useState, FormEvent, useEffect } from 'react';
import { ContributionClaimData } from '../../contributions/components/ContributionClaimsList';
import { DisputeCategory } from '../models/dispute';

interface SubmitDisputeModalProps {
  isOpen: boolean;
  onClose: () => void;
  claim: ContributionClaimData | null;
  onSubmit: (data: {
    claimId: string;
    category: DisputeCategory;
    explanation: string;
  }) =>
    | { success: boolean; dispute?: unknown; error?: string }
    | Promise<{ success: boolean; dispute?: unknown; error?: string }>;
}

export function SubmitDisputeModal({
  isOpen,
  onClose,
  claim,
  onSubmit,
}: SubmitDisputeModalProps) {
  const [category, setCategory] = useState<DisputeCategory>('flag_appeal');
  const [explanation, setExplanation] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setExplanation('');
      setError('');
      // Default to flag_appeal if claim has userReview === 'flagged', else attribution_dispute
      if (claim?.userReview === 'flagged' || claim?.status.toLowerCase().includes('flagged')) {
        setCategory('flag_appeal');
      } else {
        setCategory('attribution_dispute');
      }
    }
  }, [isOpen, claim]);

  if (!isOpen || !claim) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (explanation.trim().length < 10) {
      setError('Please provide a meaningful explanation of at least 10 characters.');
      return;
    }

    const result = onSubmit({
      claimId: claim!.id,
      category,
      explanation: explanation.trim(),
    });

    if (result instanceof Promise) {
      result
        .then((res) => {
          if (!res.success) {
            setError(res.error || 'Failed to submit dispute.');
            return;
          }
          onClose();
        })
        .catch((err: unknown) => {
          const msg = err instanceof Error ? err.message : 'Failed to submit dispute.';
          setError(msg);
        });
      return;
    }

    if (!result.success) {
      setError(result.error || 'Failed to submit dispute.');
      return;
    }

    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dispute-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-brand-ink/40 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface rounded-3xl shadow-popover border border-warm-border max-w-lg w-full max-h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-3.5rem)] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between p-4 sm:p-5 border-b border-warm-border/60 shrink-0">
          <div>
            <div className="inline-flex items-center mb-1">
              <span className="text-[10px] font-bold tracking-wide uppercase text-amber-900 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-300">
                Non-Punitive Mediation
              </span>
            </div>
            <h2 id="dispute-modal-title" className="text-lg sm:text-xl font-bold text-brand-ink font-display">
              Submit Dispute or Appeal
            </h2>
            <p className="text-xs text-brand-muted mt-0.5">
              Request an instructor review regarding a contribution claim or peer evaluation.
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

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1 text-xs">
            {/* Target Claim Summary */}
            <div className="bg-canvas/70 border border-warm-border rounded-2xl p-4 space-y-2 shadow-2xs">
              <div className="text-[11px] font-bold text-brand-muted uppercase tracking-wider">
                Target Contribution Claim
              </div>
              <div className="font-bold text-brand-ink text-sm sm:text-base">{claim.title}</div>
              <div className="text-brand-muted flex flex-wrap gap-2 text-xs">
                <span>Author: <strong className="text-brand-ink font-semibold">{claim.author}</strong></span>
                <span className="text-warm-border font-bold">•</span>
                <span>Self-reported: <strong className="text-brand-ink font-mono font-semibold">{claim.selfReportedHours} hrs</strong></span>
                <span className="text-warm-border font-bold">•</span>
                <span>Status: <strong className="text-brand-ink font-semibold">{claim.status}</strong></span>
              </div>
              {claim.flagReason && (
                <div className="mt-2 pt-2 border-t border-warm-border/60 text-amber-900 bg-amber-50/70 p-2.5 rounded-xl border border-amber-200/80 italic">
                  Peer flag reason: &quot;{claim.flagReason}&quot;
                </div>
              )}
            </div>

            {/* Safety & Educational Disclaimer */}
            <div className="bg-surface-tint border border-warm-border rounded-2xl p-4 text-brand-ink space-y-1.5 shadow-2xs">
              <div className="font-bold text-brand-ink flex items-center gap-2">
                <span>🛡️</span>
                <span>Instructor Mediation Notice</span>
              </div>
              <p className="text-[11px] leading-relaxed text-brand-muted">
                Disputes are reviewed manually by your instructor. The system does not calculate automatic fairness scores, rank members, or assign penalties. Self-reported hours and missing evidence are treated as conversational indicators, not proof of misconduct.
              </p>
            </div>

            {/* Dispute Category */}
            <div>
              <label htmlFor="dispute-category" className="block text-xs font-bold text-brand-ink mb-1.5">
                Dispute / Appeal Category <span className="text-rose-500">*</span>
              </label>
              <select
                id="dispute-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as DisputeCategory)}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-warm-border rounded-xl focus:outline-none focus:border-brand-ink focus:ring-2 focus:ring-brand-ink/20 bg-canvas/40 text-brand-ink transition-colors cursor-pointer"
              >
                <option value="flag_appeal">
                  Peer Review Flag Contest (Contest a clarification flag)
                </option>
                <option value="attribution_dispute">
                  Attribution &amp; Credit Disagreement (Authorship or effort distribution)
                </option>
                <option value="scope_clarification">
                  Scope &amp; Evidence Clarification (Missing context or scope definition)
                </option>
              </select>
            </div>

            {/* Explanation Field */}
            <div>
              <label htmlFor="dispute-explanation" className="block text-xs font-bold text-brand-ink mb-1.5">
                Explanation &amp; Justification <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="dispute-explanation"
                rows={4}
                value={explanation}
                onChange={(e) => {
                  setExplanation(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Explain clearly what you are disputing, any evidence or context the instructor should inspect, and your proposed resolution..."
                className={`w-full px-3.5 py-2.5 text-xs sm:text-sm bg-canvas/40 border rounded-xl text-brand-ink placeholder:text-brand-muted/60 focus:outline-none focus:ring-2 transition-all ${
                  error
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-warm-border focus:border-brand-ink focus:ring-brand-ink/20'
                }`}
              />
              <p className="text-[11px] text-brand-muted mt-1.5 leading-relaxed">
                Minimum 10 characters. Provide objective context to help your instructor mediate fairly.
              </p>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold">
                {error}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 p-4 sm:p-5 bg-canvas/40 border-t border-warm-border/60 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-xs font-semibold text-brand-ink bg-surface border border-warm-border hover:bg-canvas rounded-full transition-all cursor-pointer shadow-2xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-brand-ink bg-primary-cta hover:bg-primary-cta-hover active:bg-primary-cta-active border border-brand-ink rounded-full shadow-btn active:translate-y-0.5 transition-all cursor-pointer"
            >
              Submit Dispute for Review
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
