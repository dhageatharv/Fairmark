import { useState, FormEvent } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../auth/context/AuthContext';
import { useProject, Project } from '../context/ProjectContext';
import { FairmarkLogo } from '../../../components/common/FairmarkLogo';

export function ProjectSelectionPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const initialNotice = (location.state as { message?: string } | null)?.message || '';
  const [statusNotice, setStatusNotice] = useState(initialNotice);
  const {
    projects,
    createProject,
    joinProject,
    selectProject,
    isLoading,
    projectError,
  } = useProject();

  const studentName = user?.name || 'Alex Rivera';

  // Create Project Form State
  const [createName, setCreateName] = useState('');
  const [createCourse, setCreateCourse] = useState('');
  const [createDesc, setCreateDesc] = useState('');
  const [createError, setCreateError] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Join Project Form State
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joinSuccessNotice, setJoinSuccessNotice] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  function handleCreateSubmit(e: FormEvent) {
    e.preventDefault();
    if (!createName.trim()) {
      setCreateError('Project name is required.');
      return;
    }
    if (!createCourse.trim()) {
      setCreateError('Course or subject is required.');
      return;
    }

    const res = createProject({
      name: createName,
      course: createCourse,
      description: createDesc,
    });

    if (res instanceof Promise) {
      setIsCreating(true);
      setCreateError('');
      res
        .then(() => {
          setIsCreating(false);
          setCreateName('');
          setCreateCourse('');
          setCreateDesc('');
          setCreateError('');
          navigate('/dashboard');
        })
        .catch((err: unknown) => {
          setIsCreating(false);
          const msg = err instanceof Error ? err.message : 'Failed to create project.';
          setCreateError(msg);
        });
      return;
    }

    setCreateName('');
    setCreateCourse('');
    setCreateDesc('');
    setCreateError('');
    navigate('/dashboard');
  }

  function handleJoinSubmit(e: FormEvent) {
    e.preventDefault();
    setJoinError('');
    setJoinSuccessNotice('');

    if (!joinCode.trim()) {
      setJoinError('Please enter an invitation code.');
      return;
    }

    const result = joinProject(joinCode);

    if (result instanceof Promise) {
      setIsJoining(true);
      result
        .then((res) => {
          setIsJoining(false);
          if (!res.success) {
            setJoinError(res.error || 'Invalid invitation code.');
            return;
          }
          setJoinCode('');
          navigate('/dashboard');
        })
        .catch((err: unknown) => {
          setIsJoining(false);
          const msg = err instanceof Error ? err.message : 'Failed to join project.';
          setJoinError(msg);
        });
      return;
    }

    if (!result.success) {
      setJoinError(result.error || 'Invalid invitation code.');
      return;
    }

    setJoinCode('');
    navigate('/dashboard');
  }

  function handleSelect(project: Project) {
    selectProject(project.id);
    navigate('/dashboard');
  }

  function handleSignOut() {
    logout();
    navigate('/');
  }

  return (
    <div className="min-h-screen bg-canvas text-brand-ink flex flex-col justify-between font-sans">
      {/* Top Header */}
      <header className="bg-canvas/90 backdrop-blur-md border-b border-brand-border sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center hover:opacity-90 transition-opacity shrink-0"
            >
              <FairmarkLogo className="h-10 sm:h-12 w-auto" />
            </Link>
            <span className="text-[10px] sm:text-xs font-semibold tracking-wide uppercase text-brand-muted bg-surface-tint px-2.5 py-0.5 rounded-full border border-brand-border hidden sm:inline">
              Project Selection
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-brand-ink">{studentName}</div>
              <div className="text-[11px] text-brand-muted">Student Role</div>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary-cta/25 text-brand-ink font-bold flex items-center justify-center text-xs border border-brand-ink/20 shrink-0 font-mono hidden sm:flex">
              {studentName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .substring(0, 2)
                .toUpperCase() || 'ST'}
            </div>
            <Link
              to="/profile"
              className="text-xs text-brand-ink hover:text-brand-muted font-semibold cursor-pointer px-2.5 py-1 rounded-full hover:bg-surface-tint border border-transparent hover:border-brand-border transition-colors"
            >
              Profile
            </Link>
            <span className="text-warm-border/60">•</span>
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
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 flex-1 w-full">
        {/* Section Header */}
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand-ink font-display">
            Select or Join a Team Project
          </h1>
          <p className="text-xs sm:text-sm text-brand-muted">
            Choose an existing project to open your student dashboard, or start/join a new team workspace below.
          </p>
        </div>

        {statusNotice && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-xs font-medium flex items-center justify-between gap-3 shadow-2xs">
            <span>{statusNotice}</span>
            <button
              type="button"
              onClick={() => setStatusNotice('')}
              className="text-emerald-700 hover:text-emerald-950 font-bold text-base leading-none cursor-pointer"
              aria-label="Dismiss notice"
            >
              &times;
            </button>
          </div>
        )}

        {/* Enrolled Projects List */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-brand-muted">
              Your Projects ({projects.length})
            </h2>
          </div>

          {projectError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-xs">
              {projectError}
            </div>
          )}

          {isLoading ? (
            <div className="bg-surface border border-warm-border rounded-3xl p-8 sm:p-10 text-center space-y-2">
              <p className="text-xs font-semibold text-brand-muted">
                Loading team projects...
              </p>
            </div>
          ) : projects.length === 0 ? (
            <div className="bg-surface border-2 border-warm-border border-dashed rounded-3xl p-8 sm:p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-canvas text-brand-ink font-bold flex items-center justify-center mx-auto text-xl border border-warm-border">
                📂
              </div>
              <h3 className="text-base font-bold text-brand-ink font-display">
                No Projects Joined Yet
              </h3>
              <p className="text-xs text-brand-muted max-w-md mx-auto leading-relaxed">
                You are currently not enrolled in any team projects. Create a new project for your group or enter an invitation code to join an existing team.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {projects.map((proj) => (
                <article
                  key={proj.id}
                  className="bg-surface border border-warm-border rounded-3xl p-5 sm:p-6 space-y-4 shadow-card hover:border-brand-ink/20 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-brand-ink bg-canvas px-3 py-1 rounded-full border border-warm-border">
                        {proj.course}
                      </span>
                      {proj.isSampleProject && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-brand-ink bg-accent-lime/40 border border-accent-lime px-2.5 py-0.5 rounded-full">
                          Sample Project
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-brand-ink font-display leading-snug">
                      {proj.name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-brand-muted">
                      <span>
                        Owner:{' '}
                        <strong className="text-brand-ink font-semibold">
                          {proj.ownerId === user?.id ? 'You' : proj.ownerName}
                        </strong>
                      </span>
                      <span className="text-warm-border font-bold">•</span>
                      <span>
                        {proj.members.length}{' '}
                        {proj.members.length === 1 ? 'member' : 'members'}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-brand-muted line-clamp-2 leading-relaxed">
                      {proj.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-warm-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="text-brand-muted font-mono text-xs">
                      Invite Code:{' '}
                      <strong className="text-brand-ink bg-canvas px-2.5 py-1 rounded-full border border-warm-border font-bold">
                        {proj.invitationCode}
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelect(proj)}
                      className="px-4 py-2 text-xs font-bold text-brand-ink bg-primary-cta hover:bg-primary-cta-hover active:bg-primary-cta-active border border-brand-ink rounded-full shadow-btn active:translate-y-0.5 transition-all cursor-pointer text-center"
                    >
                      Open Dashboard &rarr;
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Two-Column Forms: Create Project & Join Project */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          {/* Create Project Card */}
          <div className="bg-surface border border-warm-border rounded-3xl p-6 sm:p-7 space-y-5 shadow-card">
            <div className="space-y-1.5 border-b border-warm-border/60 pb-4">
              <h2 className="text-base sm:text-lg font-bold text-brand-ink font-display flex items-center gap-2">
                <span>➕</span> Create New Project
              </h2>
              <p className="text-xs text-brand-muted">
                Start a new group workspace. A shareable mock invitation code will be generated.
              </p>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              {createError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 font-semibold text-xs">
                  {createError}
                </div>
              )}

              <div>
                <label htmlFor="create-name" className="block font-bold text-brand-ink mb-1.5 text-xs">
                  Project Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="create-name"
                  type="text"
                  value={createName}
                  onChange={(e) => {
                    setCreateName(e.target.value);
                    if (createError) setCreateError('');
                  }}
                  placeholder="e.g. Compiler Optimization Pass"
                  className="w-full px-3.5 py-2.5 text-xs bg-canvas/40 border border-warm-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-ink/20 text-brand-ink transition-colors"
                  required
                />
              </div>

              <div>
                <label htmlFor="create-course" className="block font-bold text-brand-ink mb-1.5 text-xs">
                  Course / Subject <span className="text-rose-500">*</span>
                </label>
                <input
                  id="create-course"
                  type="text"
                  value={createCourse}
                  onChange={(e) => {
                    setCreateCourse(e.target.value);
                    if (createError) setCreateError('');
                  }}
                  placeholder="e.g. CS 430 (Compilers)"
                  className="w-full px-3.5 py-2.5 text-xs bg-canvas/40 border border-warm-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-ink/20 text-brand-ink transition-colors"
                  required
                />
              </div>

              <div>
                <label htmlFor="create-desc" className="block font-bold text-brand-ink mb-1.5 text-xs">
                  Description <span className="font-normal text-brand-muted">(Optional)</span>
                </label>
                <textarea
                  id="create-desc"
                  rows={2}
                  value={createDesc}
                  onChange={(e) => setCreateDesc(e.target.value)}
                  placeholder="Briefly describe team goals and technical scope..."
                  className="w-full px-3.5 py-2.5 text-xs bg-canvas/40 border border-warm-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-ink/20 text-brand-ink transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={isCreating}
                className="w-full py-2.5 px-5 text-xs sm:text-sm font-bold text-brand-ink bg-primary-cta hover:bg-primary-cta-hover active:bg-primary-cta-active border border-brand-ink rounded-full shadow-btn active:translate-y-0.5 transition-all cursor-pointer disabled:opacity-50"
              >
                {isCreating ? 'Creating Project...' : 'Create Project & Enter Dashboard'}
              </button>
            </form>
          </div>

          {/* Join Project Card */}
          <div className="bg-surface border border-warm-border rounded-3xl p-6 sm:p-7 space-y-5 shadow-card flex flex-col justify-between">
            <div className="space-y-4">
              <div className="space-y-1.5 border-b border-warm-border/60 pb-4">
                <h2 className="text-base sm:text-lg font-bold text-brand-ink font-display flex items-center gap-2">
                  <span>🔑</span> Join Existing Project
                </h2>
                <p className="text-xs text-brand-muted">
                  Enter an invitation code provided by your teammate or instructor.
                </p>
              </div>

              <form onSubmit={handleJoinSubmit} className="space-y-4 text-xs">
                {joinError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 font-semibold text-xs">
                    {joinError}
                  </div>
                )}
                {joinSuccessNotice && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-semibold text-xs">
                    {joinSuccessNotice}
                  </div>
                )}

                <div>
                  <label htmlFor="join-code" className="block font-bold text-brand-ink mb-1.5 text-xs">
                    Invitation Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="join-code"
                    type="text"
                    value={joinCode}
                    onChange={(e) => {
                      setJoinCode(e.target.value);
                      if (joinError) setJoinError('');
                    }}
                    placeholder="Enter project invite code"
                    className="w-full px-3.5 py-2.5 text-xs uppercase font-mono tracking-wider bg-canvas/40 border border-warm-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-ink/20 text-brand-ink transition-colors"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isJoining}
                  className="w-full py-2.5 px-5 text-xs sm:text-sm font-bold text-brand-ink bg-surface hover:bg-canvas border border-warm-border rounded-full shadow-2xs transition-all cursor-pointer disabled:opacity-50"
                >
                  {isJoining ? 'Joining Project...' : 'Join Project with Code'}
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-transparent border-t border-warm-border/60 py-6 text-center text-xs text-brand-muted">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <FairmarkLogo className="h-8 sm:h-9 w-auto" />
          <span>Team Project Selection</span>
        </div>
      </footer>
    </div>
  );
}
