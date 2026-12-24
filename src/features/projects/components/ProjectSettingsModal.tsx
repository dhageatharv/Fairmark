import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProject, ProjectMember } from '../context/ProjectContext';
import { useAuth } from '../../auth/context/AuthContext';

interface ProjectSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProjectSettingsModal({ isOpen, onClose }: ProjectSettingsModalProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    activeProject,
    updateProjectDetails,
    regenerateInvitationCode,
    deleteProject,
    isOwner,
  } = useProject();

  const currentProject = activeProject;
  const ownerOfProject = currentProject ? isOwner(currentProject) : false;

  // Local state for project edit form
  const [name, setName] = useState(currentProject?.name || '');
  const [course, setCourse] = useState(currentProject?.course || '');
  const [description, setDescription] = useState(currentProject?.description || '');
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [copyFeedback, setCopyFeedback] = useState('');
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync state when modal opens
  useEffect(() => {
    if (currentProject && isOpen) {
      setName(currentProject.name);
      setCourse(currentProject.course);
      setDescription(currentProject.description);
      setFormError('');
      setSuccessMessage('');
      setCopyFeedback('');
      setIsDeleteConfirmOpen(false);
      setIsDeleting(false);
      setDeleteError('');
    }
  }, [isOpen]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!isOpen || !currentProject) return null;

  function handleSaveDetails(e: React.FormEvent) {
    e.preventDefault();
    if (!ownerOfProject) return;

    if (!name.trim()) {
      setFormError('Project name is required.');
      return;
    }
    if (!course.trim()) {
      setFormError('Course is required.');
      return;
    }

    const res = updateProjectDetails(currentProject!.id, {
      name: name.trim(),
      course: course.trim(),
      description: description.trim(),
    });

    const onDone = (success: boolean, error?: string) => {
      if (!success) {
        setFormError(error || 'Failed to update project details.');
        return;
      }
      setFormError('');
      setSuccessMessage('Project details successfully updated.');
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setSuccessMessage(''), 4000);
    };

    if (res instanceof Promise) {
      res
        .then((r) => onDone(r.success, r.error))
        .catch((err: unknown) => {
          const msg = err instanceof Error ? err.message : 'Failed to update project details.';
          onDone(false, msg);
        });
      return;
    }

    onDone(res.success, res.error);
  }

  function handleRegenerateCode() {
    if (!ownerOfProject) return;
    const res = regenerateInvitationCode(currentProject!.id);

    const onDone = (success: boolean, newCode?: string, error?: string) => {
      if (success && newCode) {
        setCopyFeedback(`New code generated: ${newCode}`);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setCopyFeedback(''), 4000);
      } else if (error) {
        setFormError(error);
      }
    };

    if (res instanceof Promise) {
      res
        .then((r) => onDone(r.success, r.newCode, r.error))
        .catch((err: unknown) => {
          const msg = err instanceof Error ? err.message : 'Failed to regenerate code.';
          onDone(false, undefined, msg);
        });
      return;
    }

    onDone(res.success, res.newCode, res.error);
  }

  function handleCopyCode() {
    if (navigator?.clipboard?.writeText) {
      try {
        navigator.clipboard.writeText(currentProject!.invitationCode);
      } catch {
        // fallback ignored in testing environments
      }
    }
    setCopyFeedback('Copied to clipboard!');
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopyFeedback(''), 3000);
  }

  function handleConfirmDeleteProject() {
    if (!ownerOfProject || !currentProject || isDeleting) return;

    const projectName = currentProject.name;
    setDeleteError('');
    setIsDeleting(true);

    const res = deleteProject(currentProject.id);

    const onDone = (success: boolean, message?: string, error?: string) => {
      setIsDeleting(false);
      if (!success) {
        setDeleteError(error || 'Failed to delete project. Please try again.');
        return;
      }

      setIsDeleteConfirmOpen(false);
      onClose();
      navigate('/projects', {
        replace: true,
        state: {
          message: message || `Project "${projectName}" has been permanently deleted.`,
        },
      });
    };

    if (res instanceof Promise) {
      res
        .then((r) => onDone(r.success, r.message, r.error))
        .catch((err: unknown) => {
          const msg = err instanceof Error ? err.message : 'Failed to delete project.';
          onDone(false, undefined, msg);
        });
      return;
    }

    onDone(res.success, res.message, res.error);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-brand-ink/40 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface rounded-3xl shadow-popover border border-warm-border max-w-xl w-full max-h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-3.5rem)] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="flex items-start justify-between p-4 sm:p-5 border-b border-warm-border/60 shrink-0">
          <div>
            <div className="inline-flex items-center mb-1">
              <span className="text-[10px] font-semibold tracking-wide uppercase text-brand-muted bg-surface-tint px-2.5 py-0.5 rounded-full border border-warm-border">
                Project Administration
              </span>
            </div>
            <h2 id="settings-modal-title" className="text-lg sm:text-xl font-bold text-brand-ink font-display">
              Project Setup &amp; Team Management
            </h2>
            <p className="text-xs text-brand-muted mt-0.5">
              Manage project metadata, view enrolled team members, and handle invitation codes.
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

        {/* Modal Body - Scrollable */}
        <div className="overflow-y-auto p-4 sm:p-5 space-y-6 flex-1 text-xs">
          {/* Ownership Badge / Status */}
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between ${
              ownerOfProject
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-canvas/80 border-warm-border text-brand-ink'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="text-lg">{ownerOfProject ? '👑' : '👥'}</span>
              <div>
                <span className="font-bold">
                  {ownerOfProject ? 'You are the Project Owner' : `Owner: ${currentProject.ownerName}`}
                </span>
                <div className="text-[11px] text-brand-muted mt-0.5">
                  Owner ID: {currentProject.ownerId}
                </div>
              </div>
            </div>
            {ownerOfProject && (
              <span className="px-3 py-1 bg-surface text-emerald-800 rounded-full border border-emerald-300 font-bold text-[11px] shrink-0 shadow-2xs">
                Owner Access
              </span>
            )}
          </div>

          {/* Section 1: Edit Project Details */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-brand-ink font-display">
                1. Project Details
              </h3>
              {!ownerOfProject && (
                <span className="text-[11px] text-brand-muted italic">Read-only for members</span>
              )}
            </div>

            <form onSubmit={handleSaveDetails} className="space-y-3.5">
              <div>
                <label htmlFor="edit-name" className="block font-bold text-brand-ink mb-1.5">
                  Project Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="edit-name"
                  type="text"
                  disabled={!ownerOfProject}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (formError) setFormError('');
                  }}
                  className={`w-full px-3.5 py-2 text-xs rounded-xl border transition-all ${
                    ownerOfProject
                      ? 'bg-canvas/40 border-warm-border text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-ink/20'
                      : 'bg-surface-tint border-warm-border/80 text-brand-muted cursor-not-allowed'
                  }`}
                  required
                />
              </div>

              <div>
                <label htmlFor="edit-course" className="block font-bold text-brand-ink mb-1.5">
                  Course / Subject <span className="text-rose-500">*</span>
                </label>
                <input
                  id="edit-course"
                  type="text"
                  disabled={!ownerOfProject}
                  value={course}
                  onChange={(e) => {
                    setCourse(e.target.value);
                    if (formError) setFormError('');
                  }}
                  className={`w-full px-3.5 py-2 text-xs rounded-xl border transition-all ${
                    ownerOfProject
                      ? 'bg-canvas/40 border-warm-border text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-ink/20'
                      : 'bg-surface-tint border-warm-border/80 text-brand-muted cursor-not-allowed'
                  }`}
                  required
                />
              </div>

              <div>
                <label htmlFor="edit-desc" className="block font-bold text-brand-ink mb-1.5">
                  Description
                </label>
                <textarea
                  id="edit-desc"
                  rows={2}
                  disabled={!ownerOfProject}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={`w-full px-3.5 py-2 text-xs rounded-xl border transition-all ${
                    ownerOfProject
                      ? 'bg-canvas/40 border-warm-border text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-ink/20'
                      : 'bg-surface-tint border-warm-border/80 text-brand-muted cursor-not-allowed'
                  }`}
                />
              </div>

              {formError && (
                <p className="text-xs text-rose-600 font-semibold">{formError}</p>
              )}
              {successMessage && (
                <p className="text-xs text-emerald-800 font-bold">{successMessage}</p>
              )}

              {ownerOfProject && (
                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-primary-cta text-brand-ink font-bold border border-brand-ink rounded-full hover:bg-primary-cta-hover active:bg-primary-cta-active shadow-btn active:translate-y-0.5 transition-all cursor-pointer text-xs"
                  >
                    Save Project Details
                  </button>
                </div>
              )}
            </form>
          </section>

          {/* Section 2: Team Members Roster */}
          <section className="space-y-3.5 border-t border-warm-border/60 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-brand-ink font-display">
                2. Team Members ({currentProject.members?.length || 0} enrolled)
              </h3>
              <span className="text-[11px] text-brand-muted">
                Active Project Roster
              </span>
            </div>

            {(!currentProject.members || currentProject.members.length === 0) ? (
              <p className="text-brand-muted text-xs italic">No members recorded.</p>
            ) : (
              <div className="border border-warm-border rounded-2xl overflow-hidden bg-surface shadow-2xs">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-canvas border-b border-warm-border text-brand-muted uppercase text-[10px] tracking-wider font-bold">
                      <th className="py-2.5 px-3.5">Member</th>
                      <th className="py-2.5 px-3.5">Email</th>
                      <th className="py-2.5 px-3.5">Role</th>
                      <th className="py-2.5 px-3.5">Status</th>
                      <th className="py-2.5 px-3.5">Enrolled</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-warm-border/60">
                    {currentProject.members.map((member: ProjectMember) => (
                      <tr
                        key={member.id}
                        className={`hover:bg-canvas/50 transition-colors ${
                          user?.id === member.id ? 'bg-primary-cta/10' : ''
                        }`}
                      >
                        <td className="py-2.5 px-3.5 font-bold text-brand-ink">
                          {member.name} {user?.id === member.id ? '(You)' : ''}
                        </td>
                        <td className="py-2.5 px-3.5 text-brand-muted font-mono text-[11px]">
                          {member.email}
                        </td>
                        <td className="py-2.5 px-3.5">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                              member.role === 'owner'
                                ? 'bg-accent-lime/40 text-brand-ink border-accent-lime'
                                : 'bg-canvas text-brand-muted border-warm-border'
                            }`}
                          >
                            {member.role === 'owner' ? '👑 Owner' : 'Member'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3.5">
                          <span className="text-[11px] font-bold text-emerald-800">
                            ● Active
                          </span>
                        </td>
                        <td className="py-2.5 px-3.5 text-brand-muted text-[11px]">
                          {member.joinedDate || 'Oct 2026'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Section 3: Invitation Code & Sharing */}
          <section className="space-y-3.5 border-t border-warm-border/60 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-brand-ink font-display">
                3. Team Invitation Code
              </h3>
              <span className="text-[11px] text-brand-muted">
                Session Shareable Code
              </span>
            </div>

            <div className="p-4 sm:p-5 bg-canvas/70 rounded-2xl border border-warm-border space-y-3 shadow-2xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="text-[11px] font-bold text-brand-muted uppercase tracking-wider">
                    Active Invitation Code:
                  </span>
                  <div className="text-2xl font-bold font-mono text-brand-ink tracking-wider">
                    {currentProject.invitationCode}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="px-4 py-2 bg-surface border border-warm-border hover:bg-canvas rounded-full font-bold text-brand-ink transition-colors cursor-pointer text-xs shadow-2xs"
                  >
                    Copy Code
                  </button>
                  {ownerOfProject && (
                    <button
                      type="button"
                      onClick={handleRegenerateCode}
                      className="px-4 py-2 bg-primary-cta border border-brand-ink hover:bg-primary-cta-hover active:bg-primary-cta-active rounded-full font-bold text-brand-ink transition-colors cursor-pointer text-xs shadow-btn active:translate-y-0.5"
                    >
                      Regenerate Code
                    </button>
                  )}
                </div>
              </div>

              {copyFeedback && (
                <p className="text-emerald-800 font-bold text-xs animate-in fade-in duration-100">
                  {copyFeedback}
                </p>
              )}

              <p className="text-[11px] text-brand-muted leading-relaxed">
                Share this code with team members. They can enter it under <strong>Join Project</strong> on the Project Selection page to enter this workspace.
              </p>
            </div>
          </section>

          {/* Section 4: Danger Zone — Owner Only Delete Project */}
          {ownerOfProject && (
            <section className="space-y-3.5 border-t border-warm-border/60 pt-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-status-danger font-display">
                  4. Danger Zone
                </h3>
                <span className="text-[11px] text-brand-muted">
                  Owner Only
                </span>
              </div>

              {!isDeleteConfirmOpen ? (
                <div className="p-4 rounded-2xl bg-status-danger-bg/40 border border-status-danger-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-status-danger">
                      Delete Project
                    </h4>
                    <p className="text-[11px] text-brand-muted leading-relaxed">
                      Permanently delete this project and its associated tasks, team enrollments, and contribution claims. This action cannot be undone.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError('');
                      setIsDeleteConfirmOpen(true);
                    }}
                    className="px-4 py-2 text-xs font-bold text-status-danger hover:text-white bg-white hover:bg-status-danger border border-status-danger/40 hover:border-status-danger rounded-full transition-all shrink-0 cursor-pointer shadow-2xs active:translate-y-0.5"
                  >
                    Delete Project
                  </button>
                </div>
              ) : (
                <div
                  role="alertdialog"
                  aria-modal="true"
                  aria-labelledby="delete-project-confirm-title"
                  className="p-4 rounded-2xl bg-status-danger-bg border border-status-danger-border space-y-3.5"
                >
                  <div className="space-y-1">
                    <h4
                      id="delete-project-confirm-title"
                      className="text-xs sm:text-sm font-bold text-status-danger font-display"
                    >
                      Confirm Permanent Project Deletion
                    </h4>
                    <p className="text-[11px] text-brand-ink leading-relaxed">
                      Deleting <strong>{currentProject.name}</strong> is <strong>permanent and irreversible</strong>. All associated tasks, team member enrollments, contribution claims, and peer reviews will be permanently removed, and other members will immediately lose access.
                    </p>
                  </div>

                  {deleteError && (
                    <div className="p-3 bg-white border border-status-danger-border rounded-xl text-xs text-status-danger font-medium leading-relaxed">
                      {deleteError}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2.5 pt-1">
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => {
                        setIsDeleteConfirmOpen(false);
                        setDeleteError('');
                      }}
                      className="px-4 py-1.5 text-xs font-semibold text-brand-muted hover:text-brand-ink bg-white border border-warm-border rounded-full transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={handleConfirmDeleteProject}
                      className="px-4 py-1.5 text-xs font-bold text-white bg-status-danger hover:bg-rose-700 active:bg-rose-800 border border-rose-900 rounded-full shadow-btn active:translate-y-0.5 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isDeleting ? 'Deleting Project...' : 'Permanently Delete Project'}
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 bg-canvas/50 border-t border-warm-border/60 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-brand-ink bg-surface border border-warm-border hover:bg-canvas rounded-full transition-colors cursor-pointer shadow-2xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
