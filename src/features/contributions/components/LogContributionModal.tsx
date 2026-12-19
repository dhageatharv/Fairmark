import { useState, useEffect } from 'react';
import { useAuth } from '../../auth/context/AuthContext';
import { TaskItem, MOCK_TASKS } from '../../tasks/components/TaskList';
import type { ContributionClaimData } from './ContributionClaimsList';

interface LogContributionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (newClaim: ContributionClaimData) => void;
  tasks?: TaskItem[];
}

export function LogContributionModal({
  isOpen,
  onClose,
  onSubmit,
  tasks,
}: LogContributionModalProps) {
  const { user } = useAuth();
  const availableTasks = tasks !== undefined ? tasks : MOCK_TASKS;
  const authorName = user?.name || 'Alex Rivera';

  const [title, setTitle] = useState('');
  const [taskId, setTaskId] = useState(availableTasks[0]?.id || 'general');
  const [description, setDescription] = useState('');
  const [hours, setHours] = useState('');
  const [evidenceType, setEvidenceType] = useState<'none' | 'file' | 'link'>('none');
  const [evidenceValue, setEvidenceValue] = useState('');

  // Form validation errors
  const [errors, setErrors] = useState<{
    title?: string;
    description?: string;
    hours?: string;
    evidenceValue?: string;
  }>({});

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setTaskId(availableTasks[0]?.id || 'general');
      setDescription('');
      setHours('');
      setEvidenceType('none');
      setEvidenceValue('');
      setErrors({});
    }
  }, [isOpen, availableTasks]);

  if (!isOpen) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const newErrors: {
      title?: string;
      description?: string;
      hours?: string;
      evidenceValue?: string;
    } = {};

    // Validate title
    if (!title.trim()) {
      newErrors.title = 'Claim title is required';
    }

    // Validate description
    if (!description.trim()) {
      newErrors.description = 'Please describe the work performed';
    }

    // Validate hours
    const parsedHours = parseFloat(hours);
    if (!hours || isNaN(parsedHours) || parsedHours <= 0) {
      newErrors.hours = 'Please enter a valid positive number of hours';
    }

    // Validate evidence
    if (evidenceType !== 'none') {
      if (!evidenceValue.trim()) {
        newErrors.evidenceValue =
          evidenceType === 'file'
            ? 'Please specify a filename or simulated file path'
            : 'Please provide a valid URL';
      } else if (evidenceType === 'link') {
        try {
          new URL(evidenceValue.trim());
        } catch {
          newErrors.evidenceValue = 'Please enter a valid URL (e.g. https://github.com/...)';
        }
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const taskObj = availableTasks.find((t) => t.id === taskId);
    const resolvedTaskTitle = taskObj ? taskObj.title : 'General Project Work';

    // Format new claim
    const newClaim: ContributionClaimData = {
      id: `claim-${Date.now()}`,
      author: `${authorName} (You)`,
      isYou: true,
      authorColor: 'text-brand-ink',
      title: title.trim(),
      description: description.trim(),
      selfReportedHours: parsedHours,
      status: 'Awaiting Peer Review',
      statusVariant: 'warning',
      userReview: 'none',
      taskTitle: resolvedTaskTitle,
      taskId: taskId && taskId !== 'general' ? taskId : undefined,
      authorId: user?.id,
      loggedDate: 'Just now',
      evidenceType: evidenceType,
      evidenceValue: evidenceType !== 'none' ? evidenceValue.trim() : undefined,
    };

    onSubmit(newClaim);
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-brand-ink/40 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface rounded-3xl shadow-popover border border-warm-border max-w-lg w-full max-h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-3.5rem)] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header - Fixed & Always Reachable */}
        <div className="flex items-start justify-between p-4 sm:p-5 border-b border-warm-border/60 shrink-0">
          <div>
            <div className="inline-flex items-center mb-1">
              <span className="text-[10px] font-semibold tracking-wide uppercase text-brand-muted bg-surface-tint px-2.5 py-0.5 rounded-full border border-warm-border">
                Contribution Logging
              </span>
            </div>
            <h2 id="modal-title" className="text-lg sm:text-xl font-bold text-brand-ink font-display">
              Log Contribution Claim
            </h2>
            <p className="text-xs text-brand-muted mt-0.5">
              Document discrete work with optional supporting evidence for peer and teacher review.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full border border-warm-border hover:border-brand-ink text-brand-muted hover:text-brand-ink hover:bg-canvas flex items-center justify-center text-lg leading-none transition-colors shrink-0 cursor-pointer ml-3"
          >
            ×
          </button>
        </div>

        {/* Form wraps scrollable body and fixed footer */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
          {/* Scrollable Form Body */}
          <div className="overflow-y-auto p-4 sm:p-5 space-y-4 flex-1">
            {/* Mandatory Fairness Notice */}
            <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-4 text-xs space-y-1.5 text-amber-950 shadow-2xs">
              <div className="font-bold flex items-center">
                Fairness &amp; Grading Notice
              </div>
              <p className="leading-relaxed text-amber-900">
                All hours are <strong>self-reported estimates</strong>. They do not constitute proof of effort,
                and are never used by any algorithm to compute or assign grades.
              </p>
            </div>

            {/* Claim Title */}
            <div>
              <label htmlFor="modal-claim-title" className="block text-xs font-bold text-brand-ink mb-1.5">
                Claim Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="modal-claim-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                }}
                placeholder="e.g. Implemented raft log compaction snapshotting"
                className={`w-full px-3.5 py-2.5 text-xs sm:text-sm bg-canvas/40 border rounded-xl text-brand-ink placeholder:text-brand-muted/60 focus:outline-none focus:ring-2 transition-all ${
                  errors.title
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-warm-border focus:border-brand-ink focus:ring-brand-ink/20'
                }`}
              />
              {errors.title && (
                <p className="text-xs text-rose-600 font-semibold mt-1">{errors.title}</p>
              )}
            </div>

            {/* Related Task */}
            <div>
              <label htmlFor="modal-related-task" className="block text-xs font-bold text-brand-ink mb-1.5">
                Related Task <span className="text-rose-500">*</span>
              </label>
              <select
                id="modal-related-task"
                value={taskId}
                onChange={(e) => setTaskId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-warm-border rounded-xl focus:outline-none focus:border-brand-ink focus:ring-2 focus:ring-brand-ink/20 bg-canvas/40 text-brand-ink transition-colors cursor-pointer"
              >
                {availableTasks.map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.title}
                  </option>
                ))}
                <option value="general">
                  {availableTasks.length === 0
                    ? 'General Project Work (No tasks planned yet)'
                    : 'General / Other task'}
                </option>
              </select>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="modal-work-description" className="block text-xs font-bold text-brand-ink mb-1.5">
                Work Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="modal-work-description"
                rows={3}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description)
                    setErrors((prev) => ({ ...prev, description: undefined }));
                }}
                placeholder="Explain the specific technical contributions made and testing performed..."
                className={`w-full px-3.5 py-2.5 text-xs sm:text-sm bg-canvas/40 border rounded-xl text-brand-ink placeholder:text-brand-muted/60 focus:outline-none focus:ring-2 transition-all ${
                  errors.description
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-warm-border focus:border-brand-ink focus:ring-brand-ink/20'
                }`}
              />
              {errors.description && (
                <p className="text-xs text-rose-600 font-semibold mt-1">{errors.description}</p>
              )}
            </div>

            {/* Self-Reported Hours */}
            <div>
              <label htmlFor="modal-self-reported-hours" className="block text-xs font-bold text-brand-ink mb-1.5">
                Self-Reported Hours <span className="text-rose-500">*</span>
              </label>
              <input
                id="modal-self-reported-hours"
                type="number"
                step="0.5"
                min="0.1"
                value={hours}
                onChange={(e) => {
                  setHours(e.target.value);
                  if (errors.hours) setErrors((prev) => ({ ...prev, hours: undefined }));
                }}
                placeholder="e.g. 3.5"
                className={`w-full px-3.5 py-2.5 text-xs sm:text-sm bg-canvas/40 border rounded-xl text-brand-ink placeholder:text-brand-muted/60 focus:outline-none focus:ring-2 transition-all ${
                  errors.hours
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-warm-border focus:border-brand-ink focus:ring-brand-ink/20'
                }`}
              />
              {errors.hours && (
                <p className="text-xs text-rose-600 font-semibold mt-1">{errors.hours}</p>
              )}
              <p className="text-[11px] text-brand-muted mt-1.5 leading-relaxed">
                Estimate of time dedicated to this discrete work.
              </p>
            </div>

            {/* Optional Supporting Evidence */}
            <div className="pt-3 border-t border-warm-border/60 space-y-2.5">
              <label className="block text-xs font-bold text-brand-ink">
                Supporting Evidence (Optional)
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEvidenceType('none');
                    setEvidenceValue('');
                    setErrors((prev) => ({ ...prev, evidenceValue: undefined }));
                  }}
                  className={`py-2 px-3 text-xs rounded-full border transition-all cursor-pointer ${
                    evidenceType === 'none'
                      ? 'bg-primary-cta text-brand-ink border-primary-cta font-bold shadow-btn'
                      : 'bg-surface border-warm-border text-brand-muted hover:bg-canvas font-semibold'
                  }`}
                >
                  No Evidence
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEvidenceType('file');
                    setErrors((prev) => ({ ...prev, evidenceValue: undefined }));
                  }}
                  className={`py-2 px-3 text-xs rounded-full border transition-all cursor-pointer ${
                    evidenceType === 'file'
                      ? 'bg-primary-cta text-brand-ink border-primary-cta font-bold shadow-btn'
                      : 'bg-surface border-warm-border text-brand-muted hover:bg-canvas font-semibold'
                  }`}
                >
                  Attached File
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEvidenceType('link');
                    setErrors((prev) => ({ ...prev, evidenceValue: undefined }));
                  }}
                  className={`py-2 px-3 text-xs rounded-full border transition-all cursor-pointer ${
                    evidenceType === 'link'
                      ? 'bg-primary-cta text-brand-ink border-primary-cta font-bold shadow-btn'
                      : 'bg-surface border-warm-border text-brand-muted hover:bg-canvas font-semibold'
                  }`}
                >
                  External Link
                </button>
              </div>

              {evidenceType === 'none' && (
                <p className="text-[11px] text-brand-muted bg-canvas/70 p-3 rounded-xl border border-warm-border leading-relaxed">
                  <strong>Fairness Rule:</strong> Missing evidence does not prove that work was not done. You can submit without evidence.
                </p>
              )}

              {evidenceType === 'file' && (
                <div className="space-y-1.5">
                  <input
                    type="text"
                    value={evidenceValue}
                    onChange={(e) => {
                      setEvidenceValue(e.target.value);
                      if (errors.evidenceValue)
                        setErrors((prev) => ({ ...prev, evidenceValue: undefined }));
                    }}
                    placeholder="e.g. partition_recovery_test.go"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-canvas/40 border border-warm-border rounded-xl text-brand-ink placeholder:text-brand-muted/60 focus:outline-none focus:border-brand-ink focus:ring-2 focus:ring-brand-ink/20 transition-colors"
                  />
                  {errors.evidenceValue && (
                    <p className="text-xs text-rose-600 font-semibold">{errors.evidenceValue}</p>
                  )}
                  <p className="text-[11px] text-brand-muted">
                    (Simulated file attachment for mock test phase).
                  </p>
                </div>
              )}

              {evidenceType === 'link' && (
                <div className="space-y-1.5">
                  <input
                    type="text"
                    value={evidenceValue}
                    onChange={(e) => {
                      setEvidenceValue(e.target.value);
                      if (errors.evidenceValue)
                        setErrors((prev) => ({ ...prev, evidenceValue: undefined }));
                    }}
                    placeholder="e.g. https://github.com/org/repo/pull/42"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-canvas/40 border border-warm-border rounded-xl text-brand-ink placeholder:text-brand-muted/60 focus:outline-none focus:border-brand-ink focus:ring-2 focus:ring-brand-ink/20 transition-colors"
                  />
                  {errors.evidenceValue && (
                    <p className="text-xs text-rose-600 font-semibold">{errors.evidenceValue}</p>
                  )}
                  <p className="text-[11px] text-brand-muted">
                    URL to pull request, design doc, or repository commit.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons - Fixed & Always Reachable */}
          <div className="p-4 sm:p-5 border-t border-warm-border/60 bg-canvas/40 shrink-0 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-2 text-xs sm:text-sm font-semibold text-brand-ink bg-surface border border-warm-border rounded-full hover:bg-canvas transition-all cursor-pointer shadow-2xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2 text-xs sm:text-sm font-bold text-brand-ink bg-primary-cta hover:bg-primary-cta-hover active:bg-primary-cta-active border border-brand-ink rounded-full shadow-btn active:translate-y-0.5 transition-all cursor-pointer"
            >
              Submit Contribution Claim
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
