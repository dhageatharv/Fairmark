import { Link } from 'react-router-dom';
import { FairmarkLogo } from '../../../components/common/FairmarkLogo';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas text-brand-ink flex flex-col justify-between selection:bg-primary-cta/30">
      {/* Top Navigation */}
      <header className="bg-canvas/90 backdrop-blur-md border-b border-brand-border sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center hover:opacity-90 transition-opacity shrink-0"
          >
            <FairmarkLogo className="h-10 sm:h-12 w-auto" />
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/login"
              className="px-3.5 py-1.5 text-xs sm:text-sm font-medium text-brand-ink hover:text-brand-muted rounded-full hover:bg-surface-tint transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="px-4 py-1.5 text-xs sm:text-sm font-semibold text-brand-ink bg-primary-cta hover:bg-primary-cta-hover active:bg-primary-cta-active border border-brand-ink rounded-full transition-all shadow-btn active:translate-y-0.5"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-16 space-y-12 sm:space-y-16 flex-1 w-full">
        {/* Hero Section */}
        <section className="text-center max-w-3xl mx-auto space-y-5 sm:space-y-6">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-brand-border text-xs font-semibold text-brand-muted shadow-2xs">
            <span>Transparent Academic Accountability</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-brand-ink font-display leading-[1.12]">
            Fair Credit for Team Projects, Powered by Transparent Audits
          </h1>

          <p className="text-sm sm:text-lg text-brand-muted leading-relaxed max-w-2xl mx-auto">
            Eliminate free-riding, opaque grading, and peer friction in academic group work. Log discrete contribution claims, verify work with non-punitive peer reviews, and preserve human instructor appeal rights.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <Link
              to="/signup"
              className="px-6 py-3 text-xs sm:text-sm font-semibold text-brand-ink bg-primary-cta hover:bg-primary-cta-hover active:bg-primary-cta-active border border-brand-ink rounded-full shadow-btn active:translate-y-0.5 transition-all"
            >
              Create Account
            </Link>
            <Link
              to="/login"
              className="px-6 py-3 text-xs sm:text-sm font-medium text-brand-ink bg-white border border-brand-border hover:bg-surface-tint hover:border-brand-border-strong rounded-full transition-all"
            >
              Sign In
            </Link>
          </div>
        </section>

        {/* Core Principles Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          <div className="bg-white border border-brand-border rounded-2xl p-6 sm:p-7 space-y-3.5 shadow-card hover:shadow-popover transition-shadow">
            <div className="w-10 h-10 rounded-full bg-primary-cta/25 text-brand-ink font-mono font-bold flex items-center justify-center text-sm border border-brand-ink/20">
              01
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-brand-ink font-display">
              Discrete Contribution Claims
            </h2>
            <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
              Students record discrete work items tied to project tasks with optional evidence (files, links, or notes). Self-reported hours provide context but are clearly distinct from verified credit.
            </p>
            <div className="pt-1">
              <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-brand-muted bg-surface-tint px-2.5 py-0.5 rounded-full border border-brand-border">
                Discrete Work Units
              </span>
            </div>
          </div>

          <div className="bg-white border border-brand-border rounded-2xl p-6 sm:p-7 space-y-3.5 shadow-card hover:shadow-popover transition-shadow">
            <div className="w-10 h-10 rounded-full bg-accent-lime/40 text-brand-ink font-mono font-bold flex items-center justify-center text-sm border border-brand-ink/20">
              02
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-brand-ink font-display">
              Non-Punitive Peer Reviews
            </h2>
            <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
              Teammates can acknowledge peer contributions or flag items for clarification. Flags explicitly request detail without implying misconduct or altering grades automatically.
            </p>
            <div className="pt-1">
              <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-brand-muted bg-surface-tint px-2.5 py-0.5 rounded-full border border-brand-border">
                Collaborative Verification
              </span>
            </div>
          </div>

          <div className="bg-white border border-brand-border rounded-2xl p-6 sm:p-7 space-y-3.5 shadow-card hover:shadow-popover transition-shadow">
            <div className="w-10 h-10 rounded-full bg-surface-tint text-brand-ink font-mono font-bold flex items-center justify-center text-sm border border-brand-ink/20">
              03
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-brand-ink font-display">
              Human-in-the-Loop Appeals
            </h2>
            <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
              Algorithms and peer dynamics never finalize grades autonomously. Complete audit logs and direct instructor appeal workflows ensure human judgment safeguards fairness.
            </p>
            <div className="pt-1">
              <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-brand-muted bg-surface-tint px-2.5 py-0.5 rounded-full border border-brand-border">
                Instructor Adjudication
              </span>
            </div>
          </div>
        </section>

        {/* Call to action strip */}
        <section className="bg-surface-tint/60 border border-brand-border rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-xs">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-muted font-mono">
                Institutional Courseware
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-brand-ink font-display">
              Ready to verify contribution fairness for your course team with Fairmark?
            </h3>
            <p className="text-xs sm:text-sm text-brand-muted max-w-2xl leading-relaxed">
              Register with your institutional email to create or join student projects, log discrete contributions with evidence, and engage in peer reviews.
            </p>
          </div>

          <Link
            to="/signup"
            className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-brand-ink bg-primary-cta hover:bg-primary-cta-hover active:bg-primary-cta-active border border-brand-ink rounded-full shadow-btn active:translate-y-0.5 transition-all shrink-0 cursor-pointer"
          >
            Get Started &rarr;
          </Link>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface-tint/60 border-t border-brand-border py-6 text-center text-xs text-brand-muted mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <FairmarkLogo className="h-8 sm:h-9 w-auto" />
          <span className="text-brand-muted/70 font-mono text-[11px]">
            Educational Technology Project · Institutional Grade Evaluation
          </span>
        </div>
      </footer>
    </div>
  );
}
