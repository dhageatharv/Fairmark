import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { generateProjectReportCsv, sanitizeCsvCell } from './features/instructor/utils/csvExport';
import { SAMPLE_PROJECT } from './features/projects/context/ProjectContext';
import { ContributionClaimsList } from './features/contributions/components/ContributionClaimsList';

describe('Landing Page & Mock Authentication Flow', () => {
  it('renders landing page with product explanation and mock notice', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(/Fair Credit for Team Projects, Powered by Transparent Audits/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Discrete Contribution Claims/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Non-Punitive Peer Reviews/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Human-in-the-Loop Appeals/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Transparent Academic Accountability/i)).toBeInTheDocument();

    const logos = screen.getAllByRole('img', { name: /Fairmark/i });
    expect(logos.length).toBeGreaterThanOrEqual(2); // Header + Footer
    logos.forEach((logo) => {
      expect(logo).toHaveAttribute('src', '/assets/fairmark-logo.png');
    });
  });

  it('navigates from landing page to login and allows switching between login and signup', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    // Click "Sign In" link in header
    const signInLinks = screen.getAllByRole('link', { name: /^Sign In$/i });
    fireEvent.click(signInLinks[0]!);

    // Should be on login screen
    expect(
      screen.getByRole('heading', { name: /Sign In to Your Account/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Fairmark/i })).toHaveAttribute(
      'src',
      '/assets/fairmark-logo.png',
    );
    expect(screen.getAllByText(/Institutional Authentication/i).length).toBeGreaterThan(0);

    // Click "Register student account" link
    const createAccountLink = screen.getByRole('link', {
      name: /Register student account/i,
    });
    fireEvent.click(createAccountLink);

    // Should be on signup screen
    expect(
      screen.getByRole('heading', { name: /Register Student Account/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Student Registration/i).length).toBeGreaterThan(0);
  });

  it('navigates from landing page to signup via Get Started button', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    const getStartedLink = screen.getAllByRole('link', {
      name: /Get Started/i,
    })[0]!;
    fireEvent.click(getStartedLink);

    expect(
      screen.getByRole('heading', { name: /Register Student Account/i }),
    ).toBeInTheDocument();
  });

  it('signs in as student and redirects to the project selection page', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>,
    );

    // Fill credentials as student
    const emailInput = screen.getByLabelText(/Institutional Email/i);
    fireEvent.change(emailInput, {
      target: { value: 'student.test@university.edu' },
    });

    const studentRadio = screen.getByRole('radio', { name: /Student Role/i });
    fireEvent.click(studentRadio);

    const submitBtn = screen.getByRole('button', { name: /^Sign In$/i });
    fireEvent.click(submitBtn);

    // Should reach Project Selection page
    expect(
      screen.getByRole('heading', { name: /Select or Join a Team Project/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Distributed Database Sharding Engine'),
    ).toBeInTheDocument();
  });

  it('signs in as instructor and displays instructor workspace instead of student dashboard', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>,
    );

    const instructorRadio = screen.getByRole('radio', {
      name: /Instructor Role/i,
    });
    fireEvent.click(instructorRadio);

    const submitBtn = screen.getByRole('button', { name: /^Sign In$/i });
    fireEvent.click(submitBtn);

    // Should arrive on instructor workspace
    expect(
      screen.getByText(/Instructor Portal/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Prof. Davis')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Disputes & Appeals Queue/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Implement Raft consensus heartbeat'),
    ).not.toBeInTheDocument();
  });

  it('registers a new mock account and redirects to project selection with empty state', () => {
    render(
      <MemoryRouter initialEntries={['/signup']}>
        <App />
      </MemoryRouter>,
    );

    const nameInput = screen.getByLabelText(/Full Name/i);
    const emailInput = screen.getByLabelText(/Institutional Email/i);

    fireEvent.change(nameInput, { target: { value: 'Morgan Chase' } });
    fireEvent.change(emailInput, { target: { value: 'mchase@university.edu' } });

    const submitBtn = screen.getByRole('button', {
      name: /^Create Account$/i,
    });
    fireEvent.click(submitBtn);

    // New student arrives on Project Selection page
    expect(
      screen.getByRole('heading', { name: /Select or Join a Team Project/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/No Projects Joined Yet/i)).toBeInTheDocument();
    expect(screen.getByText('Morgan Chase')).toBeInTheDocument();
  });

  it('signs out from the dashboard header and returns to landing page', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    // Initial state: on dashboard
    expect(screen.getByText('Recent Contribution Claims')).toBeInTheDocument();

    // Click Sign Out
    const signOutBtn = screen.getByRole('button', { name: /Sign Out/i });
    fireEvent.click(signOutBtn);

    // Returns to landing page
    expect(
      screen.getByText(/Fair Credit for Team Projects, Powered by Transparent Audits/i),
    ).toBeInTheDocument();
  });
});

describe('Priority 2: Project Selection, Create & Join Project Flow', () => {
  it('renders project selection page with default sample project and action forms', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /Select or Join a Team Project/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Distributed Database Sharding Engine'),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/RAFT-440/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: /Create New Project/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Join Existing Project/i })).toBeInTheDocument();
  });

  it('allows opening the dashboard for an enrolled project', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <App />
      </MemoryRouter>,
    );

    const openDashboardBtn = screen.getByRole('button', { name: /Open Dashboard/i });
    fireEvent.click(openDashboardBtn);

    // Arrives on dashboard for that project
    expect(screen.getByRole('heading', { name: 'Distributed Database Sharding Engine' })).toBeInTheDocument();
    expect(screen.getByText(/Course: CS 440 \(Distributed Systems\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Switch Project/i)).toBeInTheDocument();
  });

  it('navigates back to project selection from dashboard via Switch Project link', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    const switchProjectLink = screen.getByRole('link', { name: /Switch Project/i });
    fireEvent.click(switchProjectLink);

    expect(
      screen.getByRole('heading', { name: /Select or Join a Team Project/i }),
    ).toBeInTheDocument();
  });

  it('creates a new project and navigates to its dashboard with mock invitation code', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <App />
      </MemoryRouter>,
    );

    // Fill Create Project form
    const nameInput = screen.getByLabelText(/Project Name/i);
    const courseInput = screen.getByLabelText(/Course \/ Subject/i);
    const descInput = screen.getByLabelText(/Description/i);

    fireEvent.change(nameInput, { target: { value: 'Peer-to-Peer File Transfer' } });
    fireEvent.change(courseInput, { target: { value: 'CS 455 (Computer Networks)' } });
    fireEvent.change(descInput, { target: { value: 'BitTorrent client with DHT peer discovery.' } });

    const submitBtn = screen.getByRole('button', { name: /Create Project & Enter Dashboard/i });
    fireEvent.click(submitBtn);

    // Should navigate to dashboard for the new project
    expect(screen.getByRole('heading', { name: 'Peer-to-Peer File Transfer' })).toBeInTheDocument();
    expect(screen.getByText(/CS 455 \(Computer Networks\)/i)).toBeInTheDocument();
    expect(screen.getByText(/BitTorrent client with DHT peer discovery/i)).toBeInTheDocument();
    // In Priority 4, the dashboard connects to project-specific data, showing empty states for new projects
    expect(screen.getByText(/No tasks planned yet/i)).toBeInTheDocument();
    expect(screen.getByText(/No contribution claims logged yet/i)).toBeInTheDocument();
  });

  it('joins an existing project with valid mock code ML-301 and enters dashboard', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <App />
      </MemoryRouter>,
    );

    const codeInput = screen.getByLabelText(/Invitation Code/i);
    fireEvent.change(codeInput, { target: { value: 'ML-301' } });

    const joinBtn = screen.getByRole('button', { name: /Join Project with Code/i });
    fireEvent.click(joinBtn);

    // Should navigate to the joined project's dashboard
    expect(screen.getByRole('heading', { name: 'Autonomous Drone Navigation & Obstacle Avoidance' })).toBeInTheDocument();
    expect(screen.getByText(/CS 301 \(Machine Learning & Robotics\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Code: ML-301/i)).toBeInTheDocument();
  });

  it('displays inline error when an invalid invitation code is submitted', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <App />
      </MemoryRouter>,
    );

    const codeInput = screen.getByLabelText(/Invitation Code/i);
    fireEvent.change(codeInput, { target: { value: 'INVALID-CODE-999' } });

    const joinBtn = screen.getByRole('button', { name: /Join Project with Code/i });
    fireEvent.click(joinBtn);

    expect(screen.getByText(/Invalid invitation code/i)).toBeInTheDocument();
    expect(screen.getByText(/For testing, try mock code RAFT-440 or ML-301/i)).toBeInTheDocument();
  });

  it('handles re-entering code for an already joined project by selecting it without duplicates', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <App />
      </MemoryRouter>,
    );

    // RAFT-440 is already enrolled in the session
    const codeInput = screen.getByLabelText(/Invitation Code/i);
    fireEvent.change(codeInput, { target: { value: 'RAFT-440' } });

    const joinBtn = screen.getByRole('button', { name: /Join Project with Code/i });
    fireEvent.click(joinBtn);

    // Navigates directly to the dashboard
    expect(screen.getByRole('heading', { name: 'Distributed Database Sharding Engine' })).toBeInTheDocument();
  });
});

describe('Priority 3: Project Setup, Invitations & Team Membership', () => {
  it('opens project setup modal and displays owner identification and team roster', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    // Click "Project Setup & Team"
    const settingsBtn = screen.getByRole('button', { name: /Project Setup & Team/i });
    fireEvent.click(settingsBtn);

    // Modal is visible
    expect(screen.getByText('Project Setup & Team Management')).toBeInTheDocument();
    expect(screen.getByText(/You are the Project Owner/i)).toBeInTheDocument();
    expect(screen.getByText(/Owner ID: user-alex-rivera/i)).toBeInTheDocument();

    // Roster is rendered
    expect(screen.getByRole('heading', { name: /2\.\s*Team Members/i })).toBeInTheDocument();
    expect(screen.getByText('jordan.lee@university.edu')).toBeInTheDocument();

    // Close modal
    const closeBtn = screen.getByRole('button', { name: /Close$/i });
    fireEvent.click(closeBtn);

    expect(screen.queryByText('Project Setup & Team Management')).not.toBeInTheDocument();
  });

  it('owner can successfully edit project name, course, and description', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Project Setup & Team/i }));

    const nameInput = screen.getByLabelText(/Project Name/i);
    const courseInput = screen.getByLabelText(/Course \/ Subject/i);

    fireEvent.change(nameInput, { target: { value: 'Distributed Sharding & Raft Cluster' } });
    fireEvent.change(courseInput, { target: { value: 'CS 440 (Advanced Distributed Systems)' } });

    const submitBtn = screen.getByRole('button', { name: /Save Project Details/i });
    fireEvent.submit(submitBtn.closest('form')!);

    expect(screen.getByText(/Project details successfully updated/i)).toBeInTheDocument();

    // Close modal and check header
    fireEvent.click(screen.getByRole('button', { name: /Close$/i }));

    expect(screen.getByRole('heading', { name: 'Distributed Sharding & Raft Cluster' })).toBeInTheDocument();
    expect(screen.getByText(/CS 440 \(Advanced Distributed Systems\)/i)).toBeInTheDocument();
  });

  it('validation prevents owner from saving empty project name or course', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Project Setup & Team/i }));

    const nameInput = screen.getByLabelText(/Project Name/i);
    fireEvent.change(nameInput, { target: { value: '' } });

    const submitBtn = screen.getByRole('button', { name: /Save Project Details/i });
    fireEvent.submit(submitBtn.closest('form')!);

    expect(screen.getByText(/Project name is required/i)).toBeInTheDocument();
  });

  it('non-owner sees read-only project settings and cannot edit metadata or regenerate code', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <App />
      </MemoryRouter>,
    );

    // Join ML-301 owned by Elena Rostova
    const codeInput = screen.getByLabelText(/Invitation Code/i);
    fireEvent.change(codeInput, { target: { value: 'ML-301' } });
    const joinSubmitBtn = screen.getByRole('button', { name: /Join Project with Code/i });
    fireEvent.submit(joinSubmitBtn.closest('form')!);

    // Arrives on ML-301 dashboard
    expect(screen.getByRole('heading', { name: 'Autonomous Drone Navigation & Obstacle Avoidance' })).toBeInTheDocument();

    // Open settings modal
    fireEvent.click(screen.getByRole('button', { name: /Project Setup & Team/i }));

    // Clearly identifies non-owner status
    expect(screen.getByText(/Owner: Elena Rostova/i)).toBeInTheDocument();
    expect(screen.getByText(/Owner ID: user-elena-rostova/i)).toBeInTheDocument();

    // Inputs are disabled
    expect(screen.getByLabelText(/Project Name/i)).toBeDisabled();
    expect(screen.getByLabelText(/Course \/ Subject/i)).toBeDisabled();

    // Save, Regenerate, and Delete Project buttons are NOT rendered for non-owners
    expect(screen.queryByRole('button', { name: /Save Project Details/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Regenerate Code/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Delete Project/i })).not.toBeInTheDocument();
  });

  it('owner can regenerate invitation code and copy code with feedback', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Project Setup & Team/i }));

    // Copy code button feedback
    const copyBtn = screen.getByRole('button', { name: /Copy Code/i });
    fireEvent.click(copyBtn);
    expect(screen.getByText(/Copied to clipboard!/i)).toBeInTheDocument();

    // Regenerate code
    const regenBtn = screen.getByRole('button', { name: /Regenerate Code/i });
    fireEvent.click(regenBtn);

    expect(screen.getByText(/New code generated: PROJ-/i)).toBeInTheDocument();
  });

  it('owner can cancel or permanently delete a project with confirmation and redirect to projects list', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Project Setup & Team/i }));

    // Delete Project option is visible to owner
    const deleteBtn = screen.getByRole('button', { name: /^Delete Project$/i });
    fireEvent.click(deleteBtn);

    // Confirmation dialog warns about permanent deletion
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(screen.getByText(/Confirm Permanent Project Deletion/i)).toBeInTheDocument();
    expect(screen.getByText(/permanent and irreversible/i)).toBeInTheDocument();

    // Cancel preserves the project
    const alertDialog = screen.getByRole('alertdialog');
    fireEvent.click(within(alertDialog).getByRole('button', { name: /^Cancel$/i }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Delete Project$/i })).toBeInTheDocument();

    // Confirm deletion
    fireEvent.click(screen.getByRole('button', { name: /^Delete Project$/i }));
    const confirmDialog = screen.getByRole('alertdialog');
    fireEvent.click(
      within(confirmDialog).getByRole('button', { name: /Permanently Delete Project/i }),
    );

    // Redirects owner to /projects with success message and removed project
    expect(
      screen.getByRole('heading', { name: /Select or Join a Team Project/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Project "Distributed Database Sharding Engine" has been permanently deleted\./i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Your Projects \(0\)/i)).toBeInTheDocument();
  });
});

describe('Preserved Student Dashboard Features', () => {
  it('renders the Fairmark logo on dashboard without duplicate brand text', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    const logo = screen.getByRole('img', { name: /Fairmark/i });
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute('src', '/assets/fairmark-logo.png');
    expect(screen.queryByText(/^Fairmark$/i)).not.toBeInTheDocument();
  });

  it('opens and closes the Log Contribution modal', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    // Initial state: modal not visible
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Click "+ Log Contribution (Mock)"
    const logButton = screen.getByRole('button', {
      name: /\+ Log Contribution/i,
    });
    fireEvent.click(logButton);

    // Modal is now visible
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Log Contribution Claim')).toBeInTheDocument();

    // Close using Cancel button
    const cancelButton = screen.getByRole('button', { name: /Cancel/i });
    fireEvent.click(cancelButton);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('validates fields and successfully submits a new contribution claim', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    // Open modal
    fireEvent.click(
      screen.getByRole('button', { name: /\+ Log Contribution/i }),
    );

    // Try submitting empty form
    const submitButtonInitial = screen.getByRole('button', {
      name: /Submit Contribution Claim/i,
    });
    fireEvent.submit(submitButtonInitial.closest('form')!);

    // Validation errors should appear
    expect(screen.getByText(/Claim title is required/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Please describe the work performed/i),
    ).toBeInTheDocument();

    // Fill valid form fields
    fireEvent.change(
      screen.getByPlaceholderText(/Implemented raft log compaction/i),
      {
        target: { value: 'Implemented memory snapshot recovery' },
      },
    );
    fireEvent.change(
      screen.getByPlaceholderText(
        /Explain the specific technical contributions/i,
      ),
      {
        target: {
          value:
            'Designed and verified memory snapshot restore on cluster reboot.',
        },
      },
    );
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. 3\.5/i), {
      target: { value: '2.5' },
    });

    // Select External Link evidence
    fireEvent.click(screen.getByRole('button', { name: /External Link/i }));
    fireEvent.change(
      screen.getByPlaceholderText(/github\.com\/org\/repo\/pull/i),
      {
        target: { value: 'https://github.com/org/repo/pull/99' },
      },
    );

    // Submit form
    const submitButton = screen.getByRole('button', {
      name: /Submit Contribution Claim/i,
    });
    fireEvent.submit(submitButton.closest('form')!);

    // Modal should close
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // New claim should be in the list
    expect(
      screen.getByText('Implemented memory snapshot recovery'),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Awaiting Peer Review/i)).toHaveLength(2);

    // Claims count should increase from 3 to 4
    expect(screen.getByText(/4 Claims/i)).toBeInTheDocument();

    // Self-reported hours should update (18.5 + 2.5 = 21 hrs)
    expect(screen.getByText(/21 hrs/i)).toBeInTheDocument();
  });

  it('filters task list between All Tasks and My Tasks', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    // Initial state: All Tasks is active (3 tasks rendered)
    expect(
      screen.getByText('Implement Raft consensus heartbeat'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Write unit tests for replication log'),
    ).toBeInTheDocument();
    expect(screen.getByText('Setup benchmark test harness')).toBeInTheDocument();

    // Click "My Tasks (1)"
    const myTasksButton = screen.getByRole('button', {
      name: /My Tasks \(1\)/i,
    });
    fireEvent.click(myTasksButton);

    // Only Alex Rivera's task should remain visible
    expect(
      screen.getByText('Implement Raft consensus heartbeat'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Write unit tests for replication log'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('Setup benchmark test harness'),
    ).not.toBeInTheDocument();

    // Click "All Tasks (3)" to restore
    const allTasksButton = screen.getByRole('button', {
      name: /All Tasks \(3\)/i,
    });
    fireEvent.click(allTasksButton);

    expect(
      screen.getByText('Implement Raft consensus heartbeat'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Write unit tests for replication log'),
    ).toBeInTheDocument();
    expect(screen.getByText('Setup benchmark test harness')).toBeInTheDocument();
  });

  it('updates task status directly from the task card and maintains filter compatibility', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    // Find the status selector for "Implement Raft consensus heartbeat"
    const raftStatusSelect = screen.getByLabelText(
      /Status for Implement Raft consensus heartbeat/i,
    );
    expect(raftStatusSelect).toHaveValue('In Progress');

    // Change status to "Completed"
    fireEvent.change(raftStatusSelect, { target: { value: 'Completed' } });
    expect(raftStatusSelect).toHaveValue('Completed');

    // Verify other tasks were not changed
    const unitTestSelect = screen.getByLabelText(
      /Status for Write unit tests for replication log/i,
    );
    expect(unitTestSelect).toHaveValue('Planned');

    // Verify filter still works with updated status
    fireEvent.click(screen.getByRole('button', { name: /My Tasks \(1\)/i }));
    const filteredRaftSelect = screen.getByLabelText(
      /Status for Implement Raft consensus heartbeat/i,
    );
    expect(filteredRaftSelect).toHaveValue('Completed');
  });

  it('supports acknowledging a peer claim and updates the dashboard metric', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    // Initial acknowledged count in header is 2 Acknowledged
    expect(screen.getByText(/2 Acknowledged/i)).toBeInTheDocument();

    // Jordan Lee's claim has "✓ Acknowledge" button
    const acknowledgeButtons = screen.getAllByRole('button', {
      name: /✓ Acknowledge/i,
    });
    expect(acknowledgeButtons.length).toBeGreaterThan(0);

    // Click Acknowledge on Jordan Lee's claim
    fireEvent.click(acknowledgeButtons[0]!);

    // Shows "Acknowledged by you"
    expect(screen.getAllByText(/Acknowledged by you/i)).toHaveLength(2);

    // Acknowledged count increments to 3 Acknowledged
    expect(screen.getByText(/3 Acknowledged/i)).toBeInTheDocument();

    // Hours should NOT change (remains 18.5 hrs)
    expect(screen.getByText(/18\.5 hrs/i)).toBeInTheDocument();
  });

  it('supports flagging a peer claim with a reason and allows undoing the flag', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    // Jordan Lee's claim has "⚑ Flag" button
    const flagButton = screen.getByRole('button', { name: /⚑ Flag/i });
    fireEvent.click(flagButton);

    // Inline form opens with reason input
    const reasonInput = screen.getByPlaceholderText(
      /Please clarify which specific/i,
    );
    expect(reasonInput).toBeInTheDocument();

    // Submit with reason
    fireEvent.change(reasonInput, {
      target: { value: 'Need breakdown of CI matrix tests' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Confirm Flag/i }));

    // Status updates to "Flagged for clarification" and reason is displayed
    expect(screen.getAllByText(/Flagged for clarification/i)).toHaveLength(2);
    expect(
      screen.getByText(/"Need breakdown of CI matrix tests"/i),
    ).toBeInTheDocument();

    // Click "Remove Flag" to undo
    fireEvent.click(screen.getByRole('button', { name: /Remove Flag/i }));

    // Reverts to Awaiting Peer Review
    expect(
      screen.getByRole('button', { name: /✓ Acknowledge/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /⚑ Flag/i })).toBeInTheDocument();
  });

  it('prevents students from reviewing their own claims', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    // Alex Rivera's claim displays non-interactive notice
    expect(
      screen.getByText(/Your contribution \(cannot review own work\)/i),
    ).toBeInTheDocument();
  });

  it('displays peer flag reason to claim author, team leader, and other project members', () => {
    render(
      <ContributionClaimsList
        claims={[
          {
            id: 'c-author',
            author: 'Alex Rivera (You)',
            isYou: true,
            authorColor: 'text-blue-700',
            title: 'Own flagged claim',
            description: 'Work logged by author',
            status: 'Peer Flagged for Review',
            statusVariant: 'warning',
            evidenceType: 'none',
            selfReportedHours: 2,
            loggedDate: 'Logged Oct 21, 2026',
            taskTitle: 'Task A',
            userReview: 'none',
            flagReason: 'Please attach benchmark output',
            flagReasons: ['Please attach benchmark output'],
          },
          {
            id: 'c-peer',
            author: 'Sam Chen',
            isYou: false,
            authorColor: 'text-emerald-700',
            title: 'Peer flagged claim viewed by team leader',
            description: 'Work logged by teammate',
            status: 'Peer Flagged for Review',
            statusVariant: 'warning',
            evidenceType: 'none',
            selfReportedHours: 3,
            loggedDate: 'Logged Oct 21, 2026',
            taskTitle: 'Task B',
            userReview: 'none',
            flagReason: 'Unclear which endpoints were tested',
            flagReasons: ['Unclear which endpoints were tested'],
          },
        ]}
      />,
    );

    expect(screen.getByText(/"Please attach benchmark output"/i)).toBeInTheDocument();
    expect(screen.getByText(/"Unclear which endpoints were tested"/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Flag Reason \(Clarification Requested\)/i)).toHaveLength(2);
  });

  it('enforces minimum 3-character flag reason in the inline flag form', () => {
    const onFlagSpy = vi.fn();
    render(
      <ContributionClaimsList
        claims={[
          {
            id: 'c-validate',
            author: 'Jordan Lee',
            isYou: false,
            authorColor: 'text-purple-700',
            title: 'Claim to validate',
            description: 'Needs review',
            status: 'Awaiting Peer Review',
            statusVariant: 'warning',
            evidenceType: 'none',
            selfReportedHours: 2,
            loggedDate: 'Logged Oct 21, 2026',
            taskTitle: 'Task C',
            userReview: 'none',
          },
        ]}
        onFlag={onFlagSpy}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /⚑ Flag/i }));
    const input = screen.getByPlaceholderText(/Please clarify which specific/i);
    fireEvent.change(input, { target: { value: 'no' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirm Flag/i }));

    expect(
      screen.getByText(/Please enter a flag reason of at least 3 characters\./i),
    ).toBeInTheDocument();
    expect(onFlagSpy).not.toHaveBeenCalled();
  });
});

describe('Priority 4: Per-Project Task & Contribution Data Isolation', () => {
  it('loads sample project with its specific 3 tasks, 3 claims, and 18.5 base hours', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    // Sample project header
    expect(screen.getByRole('heading', { name: 'Distributed Database Sharding Engine' })).toBeInTheDocument();

    // Check 3 tasks
    expect(screen.getByText('Implement Raft consensus heartbeat')).toBeInTheDocument();
    expect(screen.getByText('Write unit tests for replication log')).toBeInTheDocument();
    expect(screen.getByText('Setup benchmark test harness')).toBeInTheDocument();

    // Check 3 claims
    expect(screen.getByText('Drafted Raft leader election logic & candidate state transitions')).toBeInTheDocument();
    expect(screen.getByText('Configured automated GitHub Actions CI matrix')).toBeInTheDocument();
    expect(screen.getByText('In-person whiteboard architecture & protocol state diagramming')).toBeInTheDocument();

    // Check metrics
    expect(screen.getByText(/18\.5 hrs/i)).toBeInTheDocument();
    expect(screen.getByText(/3 Claims/i)).toBeInTheDocument();
    expect(screen.getByText(/2 Acknowledged/i)).toBeInTheDocument();
  });

  it('initializes a newly created project with empty tasks, empty claims, and zero hours', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <App />
      </MemoryRouter>,
    );

    // Fill Create Project form
    fireEvent.change(screen.getByLabelText(/Project Name/i), {
      target: { value: 'Quantum Cryptography Simulation' },
    });
    fireEvent.change(screen.getByLabelText(/Course \/ Subject/i), {
      target: { value: 'PHYS 490' },
    });
    fireEvent.change(screen.getByLabelText(/Description/i), {
      target: { value: 'Simulating BB84 quantum key distribution protocol.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Create Project & Enter Dashboard/i }));

    // Arrives in new project dashboard
    expect(screen.getByRole('heading', { name: 'Quantum Cryptography Simulation' })).toBeInTheDocument();

    // Metrics are 0
    expect(screen.getByText(/0 hrs/i)).toBeInTheDocument();
    expect(screen.getByText(/0 Claims/i)).toBeInTheDocument();
    expect(screen.getByText('0 Acknowledged')).toBeInTheDocument();

    // Empty states rendered cleanly
    expect(screen.getByText(/No tasks planned yet/i)).toBeInTheDocument();
    expect(screen.getByText(/No contribution claims logged yet/i)).toBeInTheDocument();
  });

  it('allows logging a contribution in an empty project using general project fallback and updates metrics without affecting other projects', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <App />
      </MemoryRouter>,
    );

    // Create a new project
    fireEvent.change(screen.getByLabelText(/Project Name/i), {
      target: { value: 'Compilers Lab 3' },
    });
    fireEvent.change(screen.getByLabelText(/Course \/ Subject/i), {
      target: { value: 'CS 430' },
    });
    fireEvent.change(screen.getByLabelText(/Description/i), {
      target: { value: 'AST generation and LLVM IR emission.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Project & Enter Dashboard/i }));

    // Open contribution modal
    fireEvent.click(screen.getByRole('button', { name: /\+ Log Contribution/i }));

    // Form shows fallback task option
    expect(screen.getByText(/General Project Work \(No tasks planned yet\)/i)).toBeInTheDocument();
    // Author displays logged-in user name
    expect(screen.getByText(/Alex Rivera \(You\)/i)).toBeInTheDocument();

    // Fill form using accessible labels
    fireEvent.change(screen.getByLabelText(/Claim Title/i), {
      target: { value: 'Lexer and Parser Grammar Setup' },
    });
    fireEvent.change(screen.getByLabelText(/Self-Reported Hours/i), {
      target: { value: '4.5' },
    });
    fireEvent.change(screen.getByLabelText(/Work Description/i), {
      target: { value: 'Configured ANTLR4 grammar specifications and unit tested token stream.' },
    });

    // Submit modal
    const saveButton = screen.getByRole('button', { name: /Submit Contribution Claim/i });
    const modalForm = saveButton.closest('form');
    if (modalForm) {
      fireEvent.submit(modalForm);
    } else {
      fireEvent.click(saveButton);
    }

    // Claim should now be displayed
    expect(screen.getByText('Lexer and Parser Grammar Setup')).toBeInTheDocument();
    expect(screen.getAllByText(/4\.5 hrs/i).length).toBeGreaterThanOrEqual(1);

    // Hours updated from 0 to 4.5
    expect(screen.getByText(/1 Claim/i)).toBeInTheDocument();

    // Switch back to projects and select sample project card
    fireEvent.click(screen.getByRole('link', { name: /Projects/i }));
    const sampleHeading = screen.getByRole('heading', { name: 'Distributed Database Sharding Engine' });
    const sampleCard = sampleHeading.closest('article')!;
    fireEvent.click(within(sampleCard).getByRole('button', { name: /Open Dashboard/i }));

    // Sample project retains original 18.5 hrs and 3 claims without leakage
    expect(screen.getByText(/18\.5 hrs/i)).toBeInTheDocument();
    expect(screen.getByText(/3 Claims/i)).toBeInTheDocument();
    expect(screen.queryByText('Lexer and Parser Grammar Setup')).not.toBeInTheDocument();
  });

  it('loads ML-301 distinct dataset and isolates task status updates per project', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <App />
      </MemoryRouter>,
    );

    // Join ML-301
    fireEvent.change(screen.getByLabelText(/Invitation Code/i), {
      target: { value: 'ML-301' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Join Project with Code/i }));

    // ML-301 dashboard rendered
    expect(screen.getByRole('heading', { name: 'Autonomous Drone Navigation & Obstacle Avoidance' })).toBeInTheDocument();

    // Check ML-301 specific tasks
    expect(screen.getByText('Obstacle avoidance reinforcement learning policy')).toBeInTheDocument();
    expect(screen.getByText('Stereo vision depth mapping camera calibration')).toBeInTheDocument();
    expect(screen.queryByText('Implement Raft consensus heartbeat')).not.toBeInTheDocument();

    // Check ML-301 specific claims and hours (4.0 + 3.5 = 7.5 hrs)
    expect(screen.getAllByText('Elena Rostova').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Marcus Vance').length).toBeGreaterThan(0);
    expect(screen.getByText(/7\.5 hrs/i)).toBeInTheDocument();

    // Update task status for ML-301 task
    const obstacleStatusSelect = screen.getByLabelText(/Status for Obstacle avoidance/i);
    fireEvent.change(obstacleStatusSelect, { target: { value: 'Completed' } });

    // Status updated
    expect(obstacleStatusSelect).toHaveValue('Completed');

    // Navigate to projects and switch to Sample project
    fireEvent.click(screen.getByRole('link', { name: /Switch Project/i }));
    const sampleHeading = screen.getByRole('heading', { name: 'Distributed Database Sharding Engine' });
    const sampleCard = sampleHeading.closest('article')!;
    fireEvent.click(within(sampleCard).getByRole('button', { name: /Open Dashboard/i }));

    // Verify sample project's tasks are unaffected
    expect(screen.getByText('Implement Raft consensus heartbeat')).toBeInTheDocument();
    const raftStatusSelect = screen.getByLabelText(/Status for Implement Raft consensus heartbeat/i);
    expect(raftStatusSelect).toHaveValue('In Progress');
  });

  it('updates metrics correctly without double-counting base hours when new claims are added to sample project', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    // Starts with 18.5 hrs
    expect(screen.getByText(/18\.5 hrs/i)).toBeInTheDocument();

    // Add a new claim of 3.0 hrs
    fireEvent.click(screen.getByRole('button', { name: /\+ Log Contribution/i }));
    fireEvent.change(screen.getByLabelText(/Claim Title/i), {
      target: { value: 'Client Request Batching Engine' },
    });
    fireEvent.change(screen.getByLabelText(/Self-Reported Hours/i), {
      target: { value: '3.0' },
    });
    fireEvent.change(screen.getByLabelText(/Work Description/i), {
      target: { value: 'Implemented pipelined batching for Raft append entries to maximize throughput.' },
    });

    const saveButton = screen.getByRole('button', { name: /Submit Contribution Claim/i });
    const modalForm = saveButton.closest('form');
    if (modalForm) {
      fireEvent.submit(modalForm);
    } else {
      fireEvent.click(saveButton);
    }

    // Total hours is now 18.5 + 3.0 = 21.5 hrs
    expect(screen.getByText(/21\.5 hrs/i)).toBeInTheDocument();
    expect(screen.getByText(/4 Claims/i)).toBeInTheDocument();

    // Peer acknowledgement does NOT alter total hours
    const ackButtons = screen.getAllByRole('button', { name: /✓ Acknowledge/i });
    if (ackButtons.length > 0) {
      fireEvent.click(ackButtons[0]!);
      expect(screen.getByText(/21\.5 hrs/i)).toBeInTheDocument();
    }
  });
});

describe('Priority 5: Disputes, Appeals & Instructor Reports Flow', () => {
  it('allows a student to file a dispute on any claim with meaningful explanation and updates dispute metrics', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    // Initial dispute count has 1 active demo sample dispute
    expect(screen.getByText('1 Active')).toBeInTheDocument();

    // Click "Dispute / Appeal" button on the first claim
    const disputeButtons = screen.getAllByRole('button', { name: /Dispute \/ Appeal/i });
    fireEvent.click(disputeButtons[0]!);

    // Modal opens
    expect(screen.getByRole('heading', { name: /Submit Dispute or Appeal/i })).toBeInTheDocument();
    expect(screen.getByText(/Non-Punitive Mediation/i)).toBeInTheDocument();

    // Validation: try submitting with < 10 characters explanation
    const explanationInput = screen.getByLabelText(/Explanation & Justification/i);
    fireEvent.change(explanationInput, { target: { value: 'Too short' } });
    const submitBtn = screen.getByRole('button', { name: /Submit Dispute for Review/i });
    fireEvent.submit(submitBtn.closest('form')!);

    expect(screen.getByText(/Please provide a meaningful explanation of at least 10 characters/i)).toBeInTheDocument();

    // Fill valid category and explanation
    fireEvent.change(screen.getByLabelText(/Dispute \/ Appeal Category/i), {
      target: { value: 'attribution_dispute' },
    });
    fireEvent.change(explanationInput, {
      target: { value: 'Contesting attribution: I drafted the candidate state transitions independently.' },
    });
    fireEvent.submit(submitBtn.closest('form')!);

    // Modal closes
    expect(screen.queryByRole('heading', { name: /Submit Dispute or Appeal/i })).not.toBeInTheDocument();

    // Dispute count increments from 1 to 2
    expect(screen.getByText('2 Active')).toBeInTheDocument();

    // Claim now reflects active pending dispute badge
    expect(screen.getAllByText(/⚖ Dispute Pending/i).length).toBeGreaterThanOrEqual(1);
  });

  it('prevents accidental duplicate active disputes for the same claim and category', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    // File an initial dispute on claim 0
    const disputeButtons = screen.getAllByRole('button', { name: /Dispute \/ Appeal/i });
    fireEvent.click(disputeButtons[0]!);

    fireEvent.change(screen.getByLabelText(/Dispute \/ Appeal Category/i), {
      target: { value: 'scope_clarification' },
    });
    fireEvent.change(screen.getByLabelText(/Explanation & Justification/i), {
      target: { value: 'Requesting scope clarification on Raft heartbeat timeout intervals.' },
    });
    fireEvent.submit(screen.getByRole('button', { name: /Submit Dispute for Review/i }).closest('form')!);

    // Now try filing another active dispute on the SAME claim with the SAME category
    const disputeButtonsAgain = screen.getAllByRole('button', { name: /Dispute \/ Appeal/i });
    fireEvent.click(disputeButtonsAgain[0]!);

    fireEvent.change(screen.getByLabelText(/Dispute \/ Appeal Category/i), {
      target: { value: 'scope_clarification' },
    });
    fireEvent.change(screen.getByLabelText(/Explanation & Justification/i), {
      target: { value: 'Duplicate attempt to file another scope clarification on the same claim.' },
    });
    fireEvent.submit(screen.getByRole('button', { name: /Submit Dispute for Review/i }).closest('form')!);

    // Should display duplicate prevention error
    expect(
      screen.getByText(/An active dispute for this claim and category is already pending review/i)
    ).toBeInTheDocument();
  });

  it('allows students to track their submitted disputes and instructor rulings in the appeals modal', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    // Click the "View ->" button on the Disputes & Appeals metric card
    const viewDisputesBtn = screen.getByRole('button', { name: /View →/i });
    fireEvent.click(viewDisputesBtn);

    // Modal opens
    expect(screen.getByRole('heading', { name: /Project Disputes & Appeals/i })).toBeInTheDocument();

    // Preloaded sample dispute is displayed with demo label
    const disputesModal = screen.getByRole('dialog');
    expect(within(disputesModal).getByText(/Demo Sample/i)).toBeInTheDocument();
    expect(within(disputesModal).getByText('Configured automated GitHub Actions CI matrix')).toBeInTheDocument();
    expect(within(disputesModal).getByText(/Open \(Awaiting Review\)/i)).toBeInTheDocument();

    // Close modal
    fireEvent.click(within(disputesModal).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('heading', { name: /Project Disputes & Appeals/i })).not.toBeInTheDocument();
  });

  it('restricts /instructor to authenticated instructors and redirects students to /projects', () => {
    render(
      <MemoryRouter initialEntries={['/instructor']}>
        <App />
      </MemoryRouter>,
    );

    // Unauthenticated/student user is redirected to /projects
    expect(screen.getByRole('heading', { name: /Select or Join a Team Project/i })).toBeInTheDocument();
    expect(screen.queryByText(/Instructor Portal/i)).not.toBeInTheDocument();
  });

  it('allows instructor to review disputes, record an adjudication decision, and maintains append-only history', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>,
    );

    // Log in as instructor
    fireEvent.click(screen.getByRole('radio', { name: /Instructor Role/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Sign In$/i }));

    // Arrives at instructor workspace
    expect(screen.getByText(/Instructor Portal/i)).toBeInTheDocument();
    expect(screen.getByText('Prof. Davis')).toBeInTheDocument();

    // Inspect preloaded dispute on the dashboard
    expect(screen.getByText(/Dispute #/i)).toBeInTheDocument();
    expect(screen.getByText('Configured automated GitHub Actions CI matrix')).toBeInTheDocument();

    // Click Adjudicate Dispute
    const adjudicateBtn = screen.getByRole('button', { name: /Adjudicate Dispute/i });
    fireEvent.click(adjudicateBtn);

    // Adjudication form opens
    const rationaleInput = screen.getByLabelText(/Instructor Written Rationale/i);
    const confirmBtn = screen.getByRole('button', { name: /Confirm & Record Decision/i });

    // Validation: try submitting with empty/short rationale
    fireEvent.change(rationaleInput, { target: { value: 'Too short' } });
    fireEvent.click(confirmBtn);
    expect(screen.getByText(/A written rationale of at least 10 characters is required/i)).toBeInTheDocument();

    // Provide valid rationale and uphold claim
    fireEvent.change(rationaleInput, {
      target: { value: 'Verified workflow PR and commit history; contribution is valid.' },
    });
    fireEvent.click(confirmBtn);

    // Success feedback and resolved status
    expect(screen.getByText(/Instructor decision successfully recorded/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Resolved \(1\)/i })).toBeInTheDocument();
    expect(screen.getAllByText(/UPHELD/i).length).toBeGreaterThanOrEqual(1);

    // Reconsider the decision to test append-only history preservation
    const reconsiderBtn = screen.getByRole('button', { name: /Reconsider Decision/i });
    fireEvent.click(reconsiderBtn);

    // Change to mediation notes
    const mediationRadio = screen.getByRole('radio', { name: /Mediation Notes/i });
    fireEvent.click(mediationRadio);
    const updatedRationaleInput = screen.getByLabelText(/Instructor Written Rationale/i);
    fireEvent.change(updatedRationaleInput, {
      target: { value: 'Reconsidered after speaking with teammates; credit shared on CI setup.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Confirm & Record Decision/i }));

    // Verify resolved status with new decision
    expect(screen.getByText(/RESOLVED WITH NOTES/i)).toBeInTheDocument();

    // Verify append-only history retains earlier events (at least 3 events: filed, decided, reconsidered)
    expect(screen.getByText(/Permanent Audit Trail Log \(3 events\)/i)).toBeInTheDocument();
  });

  it('maintains project isolation for disputes across different projects in instructor console', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>,
    );

    // Sign in as instructor
    fireEvent.click(screen.getByRole('radio', { name: /Instructor Role/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Sign In$/i }));

    // Active project is Distributed Database Sharding Engine with 1 dispute
    expect(screen.getByRole('heading', { name: 'Distributed Database Sharding Engine' })).toBeInTheDocument();
    expect(screen.getAllByText(/Configured automated GitHub Actions CI matrix/i).length).toBeGreaterThanOrEqual(1);

    // Switch project to ML-301
    const projectSelect = screen.getByLabelText(/Switch Project:/i);
    fireEvent.change(projectSelect, { target: { value: 'proj-ml-301' } });

    // ML-301 has 0 disputes
    expect(screen.getByText(/No disputes match the current filter/i)).toBeInTheDocument();
    expect(screen.queryByText(/Configured automated GitHub Actions CI matrix/i)).not.toBeInTheDocument();
  });

  it('renders the instructor report tab and sanitizes CSV export against formula injection', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>,
    );

    // Sign in as instructor
    fireEvent.click(screen.getByRole('radio', { name: /Instructor Role/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Sign In$/i }));

    // Switch to Report tab
    fireEvent.click(screen.getByRole('button', { name: /Fairmark Report/i }));

    // Report table and observational disclaimers rendered
    expect(screen.getByRole('heading', { name: /Fairmark Audit Report/i })).toBeInTheDocument();
    expect(screen.getByText(/Pedagogical Fairness Disclaimer/i)).toBeInTheDocument();
    expect(screen.getByText(/does not calculate automated fairness scores/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Export Report as CSV/i })).toBeInTheDocument();

    // Test CSV formula injection guards and formatting
    expect(sanitizeCsvCell('=SUM(A1:A10)')).toBe('"\'=SUM(A1:A10)"');
    expect(sanitizeCsvCell('+12345')).toBe('"\'\+12345"');
    expect(sanitizeCsvCell('-50')).toBe('"\'\-50"');
    expect(sanitizeCsvCell('@cmd')).toBe('"\'\@cmd"');
    expect(sanitizeCsvCell('Normal, with comma')).toBe('"Normal, with comma"');
    expect(sanitizeCsvCell('With "quotes"')).toBe('"With ""quotes"""');

    // Test full CSV export generation
    const csvOutput = generateProjectReportCsv(SAMPLE_PROJECT);
    expect(csvOutput).toContain('DISCLAIMER: Official Academic Evaluation Report');
    expect(csvOutput).toContain('Distributed Database Sharding Engine');
    expect(csvOutput).toContain('Alex Rivera');
    expect(csvOutput).toContain('Self-Reported Hours (Est)');
  });
});

