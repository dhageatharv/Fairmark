interface ProjectMetricsProps {
  totalHours?: number;
  claimsCount?: number;
  acknowledgedCount?: number;
  disputesCount?: number;
  onOpenDisputes?: () => void;
}

export function ProjectMetrics({
  totalHours = 18.5,
  claimsCount = 3,
  acknowledgedCount = 2,
  disputesCount = 0,
  onOpenDisputes,
}: ProjectMetricsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 pt-5 sm:pt-6">
      <div className="bg-canvas/70 rounded-2xl p-4 sm:p-5 border border-warm-border min-w-0 flex flex-col justify-between shadow-2xs hover:border-brand-ink/20 transition-all">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
            Self-Reported Hours
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-display text-brand-ink mt-1.5">
            {totalHours % 1 === 0 ? totalHours : totalHours.toFixed(1)} hrs
          </div>
        </div>
        <div className="text-xs text-brand-muted mt-2 leading-relaxed break-words">
          Student self-reported estimates. Not proof of effort and not used for automated grading.
        </div>
      </div>

      <div className="bg-canvas/70 rounded-2xl p-4 sm:p-5 border border-warm-border min-w-0 flex flex-col justify-between shadow-2xs hover:border-brand-ink/20 transition-all">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
            Claims Logged
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-display text-brand-ink mt-1.5">
            {claimsCount} {claimsCount === 1 ? 'Claim' : 'Claims'}
          </div>
        </div>
        <div className="text-xs text-brand-muted mt-2 leading-relaxed break-words">
          Discrete contribution items logged across 4 team members.
        </div>
      </div>

      <div className="bg-canvas/70 rounded-2xl p-4 sm:p-5 border border-warm-border min-w-0 flex flex-col justify-between shadow-2xs hover:border-brand-ink/20 transition-all">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
            Peer Review Status
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-display text-brand-ink mt-1.5">
            {acknowledgedCount} Acknowledged
          </div>
        </div>
        <div className="text-xs text-brand-muted mt-2 leading-relaxed break-words">
          Peer feedback only; does not replace instructor evaluation.
        </div>
      </div>

      <div
        onClick={onOpenDisputes}
        className={`bg-canvas/70 rounded-2xl p-4 sm:p-5 border border-warm-border min-w-0 flex flex-col justify-between shadow-2xs transition-all ${
          onOpenDisputes ? 'cursor-pointer hover:border-brand-ink/30 hover:bg-canvas' : ''
        }`}
      >
        <div>
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-bold uppercase tracking-wider text-brand-muted">
              Disputes &amp; Appeals
            </div>
            {onOpenDisputes && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenDisputes();
                }}
                className="text-xs text-brand-ink hover:text-brand-muted font-bold underline underline-offset-2 cursor-pointer transition-colors"
              >
                View &rarr;
              </button>
            )}
          </div>
          <div
            className={`text-2xl sm:text-3xl font-bold font-display mt-1.5 ${
              disputesCount > 0 ? 'text-amber-900' : 'text-emerald-800'
            }`}
          >
            {disputesCount} Active
          </div>
        </div>
        <div className="text-xs text-brand-muted mt-2 leading-relaxed break-words">
          {disputesCount > 0
            ? `${disputesCount} active ${disputesCount === 1 ? 'dispute' : 'disputes'} pending instructor review.`
            : 'No active disputes or appeals raised at this time.'}
        </div>
      </div>
    </div>
  );
}
