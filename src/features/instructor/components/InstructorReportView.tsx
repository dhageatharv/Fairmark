import { Project } from '../../projects/context/ProjectContext';
import { downloadCsvReport } from '../utils/csvExport';
import { StatusBadge } from '../../../components/common/StatusBadge';

interface InstructorReportViewProps {
  project: Project;
}

export function InstructorReportView({ project }: InstructorReportViewProps) {
  const claims = project.claims || [];
  const disputes = project.disputes || [];

  // Summary counts (observational only, no grading score)
  const totalClaims = claims.length;
  const totalHours = claims.reduce((sum, c) => sum + c.selfReportedHours, 0);
  const acknowledgedClaims = claims.filter(
    (c) =>
      c.userReview === 'acknowledged' ||
      (c.status.toLowerCase().includes('acknowledged') && c.userReview !== 'flagged')
  ).length;
  const flaggedClaims = claims.filter(
    (c) => c.userReview === 'flagged' || c.status.toLowerCase().includes('flagged')
  ).length;
  const activeDisputesCount = disputes.filter((d) => d.status !== 'resolved').length;
  const resolvedDisputesCount = disputes.filter((d) => d.status === 'resolved').length;

  return (
    <div className="space-y-6">
      {/* Top Banner & Export Trigger */}
      <div className="bg-surface border border-warm-border rounded-3xl p-5 sm:p-7 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center mb-1">
            <span className="text-[10px] font-bold tracking-wide uppercase text-brand-muted bg-surface-tint px-2.5 py-0.5 rounded-full border border-warm-border">
              Audit &amp; Accountability Report
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-brand-ink font-display">
            Fairmark Audit Report
          </h2>
          <p className="text-xs text-brand-muted mt-1">
            Observational synthesis of student claims, peer reviews, flags, and instructor decisions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => downloadCsvReport(project)}
          className="px-5 py-2.5 text-xs sm:text-sm font-bold text-brand-ink bg-primary-cta hover:bg-primary-cta-hover active:bg-primary-cta-active border border-brand-ink rounded-full shadow-btn active:translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer self-start sm:self-auto shrink-0 transition-all"
        >
          <span>📥</span>
          <span>Export Report as CSV</span>
        </button>
      </div>

      {/* Safety & Pedagogical Notice */}
      <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-4 sm:p-5 text-xs text-amber-950 space-y-1.5 shadow-2xs">
        <div className="font-bold flex items-center gap-2 text-amber-950 text-xs sm:text-sm">
          <span>⚠️</span>
          <span>Pedagogical Fairness Disclaimer</span>
        </div>
        <p className="leading-relaxed text-amber-900 text-xs">
          This report provides observational data for instructor judgment. It <strong>does not calculate automated fairness scores</strong>, rank team members, assign grades, or infer misconduct. Self-reported hours are unverified student estimates and must never be treated as sole proof of contribution or lack thereof.
        </p>
      </div>

      {/* Observational Metrics Summary Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
        <div className="bg-surface border border-warm-border rounded-2xl p-4 shadow-card flex flex-col justify-between hover:border-brand-ink/20 transition-all">
          <div className="text-[11px] font-bold text-brand-muted uppercase tracking-wider">
            Team Members
          </div>
          <div className="text-xl sm:text-2xl font-bold font-display text-brand-ink mt-1.5">
            {project.members.length} Enrolled
          </div>
        </div>
        <div className="bg-surface border border-warm-border rounded-2xl p-4 shadow-card flex flex-col justify-between hover:border-brand-ink/20 transition-all">
          <div className="text-[11px] font-bold text-brand-muted uppercase tracking-wider">
            Claims Logged
          </div>
          <div className="text-xl sm:text-2xl font-bold font-display text-brand-ink mt-1.5">
            {totalClaims} {totalClaims === 1 ? 'Claim' : 'Claims'}
          </div>
        </div>
        <div className="bg-surface border border-warm-border rounded-2xl p-4 shadow-card flex flex-col justify-between hover:border-brand-ink/20 transition-all">
          <div className="text-[11px] font-bold text-brand-muted uppercase tracking-wider">
            Self-Reported Hours
          </div>
          <div className="text-xl sm:text-2xl font-bold font-display text-brand-ink mt-1.5">
            {totalHours.toFixed(1)} hrs
          </div>
          <div className="text-[10px] text-brand-muted mt-1">Observational estimate</div>
        </div>
        <div className="bg-surface border border-warm-border rounded-2xl p-4 shadow-card flex flex-col justify-between hover:border-brand-ink/20 transition-all">
          <div className="text-[11px] font-bold text-brand-muted uppercase tracking-wider">
            Peer Feedback
          </div>
          <div className="text-xs sm:text-sm font-bold text-brand-ink mt-1.5">
            <span className="text-emerald-800">{acknowledgedClaims} Ack</span> ·{' '}
            <span className="text-amber-900">{flaggedClaims} Flagged</span>
          </div>
        </div>
        <div className="bg-surface border border-warm-border rounded-2xl p-4 shadow-card col-span-2 md:col-span-1 flex flex-col justify-between hover:border-brand-ink/20 transition-all">
          <div className="text-[11px] font-bold text-brand-muted uppercase tracking-wider">
            Disputes / Appeals
          </div>
          <div className="text-xs sm:text-sm font-bold text-brand-ink mt-1.5">
            <span className="text-amber-900">{activeDisputesCount} Active</span> ·{' '}
            <span className="text-emerald-800">{resolvedDisputesCount} Resolved</span>
          </div>
        </div>
      </div>

      {/* Comprehensive Claims & Audit Table */}
      <div className="bg-surface border border-warm-border rounded-3xl overflow-hidden shadow-card space-y-0">
        <div className="p-5 sm:p-6 border-b border-warm-border/60 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-brand-ink text-base sm:text-lg font-display">
              Discrete Claims &amp; Dispute Log
            </h3>
            <p className="text-xs text-brand-muted mt-0.5">
              Detailed audit trail for {project.name} ({project.course}).
            </p>
          </div>
          <span className="text-xs text-brand-muted font-mono bg-surface-tint px-2.5 py-1 rounded-full border border-warm-border">
            {claims.length} {claims.length === 1 ? 'record' : 'records'}
          </span>
        </div>

        {claims.length === 0 ? (
          <div className="p-8 text-center text-xs text-brand-muted space-y-1.5">
            <p className="font-bold text-brand-ink">No contribution records logged for this project yet.</p>
            <p>Students have not logged any work items.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-brand-ink">
              <thead className="bg-canvas border-b border-warm-border text-brand-muted uppercase font-bold text-[10px] tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Student</th>
                  <th className="py-3.5 px-4">Claim &amp; Task</th>
                  <th className="py-3.5 px-4 text-right">Self-Reported</th>
                  <th className="py-3.5 px-4">Evidence</th>
                  <th className="py-3.5 px-4">Peer Review</th>
                  <th className="py-3.5 px-4">Dispute &amp; Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-warm-border/60">
                {claims.map((claim) => {
                  const relatedDispute = disputes.find((d) => d.claimId === claim.id);

                  return (
                    <tr key={claim.id} className="hover:bg-canvas/40 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-brand-ink whitespace-nowrap">
                        {claim.author.replace(/\s*\(You\)\s*/i, '')}
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-bold text-brand-ink line-clamp-1">{claim.title}</div>
                        <div className="text-[11px] text-brand-muted">Task: {claim.taskTitle}</div>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap font-mono font-medium">
                        {claim.selfReportedHours.toFixed(1)} hrs
                      </td>
                      <td className="py-3.5 px-4 text-[11px] text-brand-muted whitespace-nowrap">
                        {claim.evidenceType === 'file' ? (
                          <span className="font-mono bg-canvas text-brand-ink px-2.5 py-0.5 rounded-full border border-warm-border font-medium">
                            📄 {claim.evidenceValue}
                          </span>
                        ) : claim.evidenceType === 'link' ? (
                          <span className="font-mono bg-canvas text-brand-ink px-2.5 py-0.5 rounded-full border border-warm-border font-medium">
                            🔗 link
                          </span>
                        ) : (
                          <span className="text-brand-muted/70 italic">none</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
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
                        {claim.flagReason && (
                          <div className="text-[10px] text-amber-900 italic mt-1 max-w-xs line-clamp-1">
                            &quot;{claim.flagReason}&quot;
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {relatedDispute ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-brand-ink text-[11px]">
                                ⚖ {relatedDispute.category.replace(/_/g, ' ')}
                              </span>
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                                  relatedDispute.status === 'resolved'
                                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-900 border border-amber-200'
                                }`}
                              >
                                {relatedDispute.status}
                              </span>
                            </div>
                            {relatedDispute.decision ? (
                              <div className="text-[11px] text-brand-ink">
                                Decision: <strong className="uppercase">{relatedDispute.decision.decision}</strong> by {relatedDispute.decision.instructorName}
                              </div>
                            ) : (
                              <div className="text-[10px] text-brand-muted italic">
                                Pending instructor review
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-brand-muted text-[11px] italic">No disputes</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
