import { Routes, Route } from 'react-router-dom';

/**
 * Placeholder home page — will be replaced with the dashboard in Phase 2.
 */
function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="font-display text-4xl font-bold text-brand-ink">
          Contribution Fairness
        </h1>
        <p className="mt-2 text-lg text-muted">
          Audit &amp; Appeal Engine
        </p>
      </div>
    </main>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
    </Routes>
  );
}
