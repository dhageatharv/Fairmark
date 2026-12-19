import { useState } from 'react';
import { useAuth } from '../../auth/context/AuthContext';

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  status: 'In Progress' | 'Planned' | 'Completed';
  statusVariant: 'warning' | 'neutral' | 'success';
  assignedTo: string;
  effortEstimate: string;
}

export const MOCK_TASKS: TaskItem[] = [
  {
    id: 't-1',
    title: 'Implement Raft consensus heartbeat',
    description: 'Timer-based leader heartbeat emission and follower timeout election trigger.',
    status: 'In Progress',
    statusVariant: 'warning',
    assignedTo: 'Alex Rivera',
    effortEstimate: '~6 hrs (est.)',
  },
  {
    id: 't-2',
    title: 'Write unit tests for replication log',
    description: 'Simulate network latency tests and partition split-brain test scenarios.',
    status: 'Planned',
    statusVariant: 'neutral',
    assignedTo: 'Jordan Lee',
    effortEstimate: '~4 hrs (est.)',
  },
  {
    id: 't-3',
    title: 'Setup benchmark test harness',
    description: 'Docker Compose cluster with 3 storage nodes and request load generator.',
    status: 'Completed',
    statusVariant: 'success',
    assignedTo: 'Sam Chen',
    effortEstimate: '~5 hrs (est.)',
  },
];

const STATUS_VARIANTS: Record<TaskItem['status'], TaskItem['statusVariant']> = {
  Planned: 'neutral',
  'In Progress': 'warning',
  Completed: 'success',
};

interface TaskListProps {
  tasks?: TaskItem[];
  onStatusChange?: (taskId: string, newStatus: TaskItem['status']) => void;
  currentStudent?: string;
}

export function TaskList({
  tasks: propTasks,
  onStatusChange: propOnStatusChange,
  currentStudent: propCurrentStudent,
}: TaskListProps = {}) {
  const { user } = useAuth();
  const currentStudent = propCurrentStudent || user?.name || 'Alex Rivera';

  // Fall back to local state only when propTasks is strictly undefined (standalone usage)
  const [localTasks, setLocalTasks] = useState<TaskItem[]>(MOCK_TASKS);
  const tasks = propTasks !== undefined ? propTasks : localTasks;

  const [filter, setFilter] = useState<'all' | 'mine'>('all');

  const totalCount = tasks.length;
  const myCount = tasks.filter((t) => t.assignedTo.includes(currentStudent)).length;

  const displayedTasks =
    filter === 'mine'
      ? tasks.filter((t) => t.assignedTo.includes(currentStudent))
      : tasks;

  function handleStatusChange(taskId: string, newStatus: TaskItem['status']) {
    if (propOnStatusChange) {
      propOnStatusChange(taskId, newStatus);
    } else {
      setLocalTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: newStatus,
                statusVariant: STATUS_VARIANTS[newStatus],
              }
            : t
        )
      );
    }
  }

  return (
    <section className="lg:col-span-1 space-y-3.5 sm:space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <h3 className="text-lg sm:text-xl font-bold font-display text-brand-ink">Assigned Tasks</h3>

        {/* Compact Toggle */}
        <div className="inline-flex self-start sm:self-auto items-center p-1 bg-surface-tint rounded-full border border-warm-border text-xs">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-full transition-all text-xs ${
              filter === 'all'
                ? 'bg-surface text-brand-ink shadow-2xs font-bold border border-warm-border/60'
                : 'text-brand-muted hover:text-brand-ink font-semibold'
            }`}
          >
            All Tasks ({totalCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('mine')}
            className={`px-3 py-1 rounded-full transition-all text-xs ${
              filter === 'mine'
                ? 'bg-surface text-brand-ink shadow-2xs font-bold border border-warm-border/60'
                : 'text-brand-muted hover:text-brand-ink font-semibold'
            }`}
          >
            My Tasks ({myCount})
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {totalCount === 0 ? (
          <div className="bg-surface border-2 border-warm-border border-dashed rounded-2xl p-6 text-center text-xs text-brand-muted space-y-2">
            <div className="text-xl">📋</div>
            <p className="font-bold text-brand-ink">No tasks planned yet</p>
            <p className="text-[11px] text-brand-muted max-w-xs mx-auto leading-relaxed">
              This project does not have any assigned tasks yet. Team members can view assignments here once tasks are created.
            </p>
          </div>
        ) : displayedTasks.length === 0 ? (
          <div className="bg-surface border border-warm-border rounded-2xl p-6 text-center text-xs text-brand-muted space-y-1.5 shadow-2xs">
            <p className="font-bold text-brand-ink">No tasks currently assigned to you</p>
            <p className="leading-relaxed">Switch back to &quot;All Tasks&quot; to view assignments across the team.</p>
          </div>
        ) : (
          displayedTasks.map((task) => (
            <div
              key={task.id}
              className="bg-surface border border-warm-border rounded-2xl p-4 sm:p-5 space-y-2.5 shadow-card hover:border-brand-ink/20 transition-all"
            >
              <div className="flex items-start justify-between gap-2.5">
                <h4 className="text-sm sm:text-base font-bold text-brand-ink leading-snug">
                  {task.title}
                </h4>

                {/* Accessible Status Selector */}
                <div
                  className="relative shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <label htmlFor={`task-status-${task.id}`} className="sr-only">
                    Status for {task.title}
                  </label>
                  <select
                    id={`task-status-${task.id}`}
                    aria-label={`Status for ${task.title}`}
                    value={task.status}
                    onChange={(e) =>
                      handleStatusChange(
                        task.id,
                        e.target.value as TaskItem['status']
                      )
                    }
                    className={`text-xs font-semibold border rounded-full px-2.5 py-1 pr-6 bg-no-repeat appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-ink/20 transition-colors ${
                      task.status === 'Completed'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : task.status === 'In Progress'
                        ? 'bg-accent-lime/40 text-brand-ink border-accent-lime/80 font-bold'
                        : 'bg-canvas text-brand-muted border-warm-border'
                    }`}
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%231F0229' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3E%3C/svg%3E")`,
                      backgroundPosition: 'right 0.35rem center',
                      backgroundSize: '0.85em 0.85em',
                    }}
                  >
                    <option value="Planned">Planned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">{task.description}</p>
              <div className="pt-2.5 border-t border-warm-border/60 flex items-center justify-between text-xs text-brand-muted">
                <span>Assigned: {task.assignedTo}</span>
                <span className="font-mono bg-canvas px-2.5 py-0.5 rounded-full border border-warm-border text-[11px] text-brand-ink font-medium">{task.effortEstimate}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
