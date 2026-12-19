import { Project } from '../../projects/context/ProjectContext';

/**
 * Sanitizes a cell value to prevent spreadsheet formula injection (CSV Injection / CWE-1236).
 * If a cell begins with =, +, -, @, \t, or \r, a leading apostrophe (') is prepended.
 */
export function sanitizeCsvCell(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  let str = String(value);

  // Guard against spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }

  // Escape double quotes by doubling them
  const escaped = str.replace(/"/g, '""');

  // Wrap in quotes if it contains commas, double quotes, or newlines
  return `"${escaped}"`;
}

/**
 * Generates an exportable CSV string from a project's contribution, review, and dispute dataset.
 * Does not calculate automatic grades, rankings, or fairness scores.
 */
export function generateProjectReportCsv(project: Project): string {
  const DISCLAIMER =
    'DISCLAIMER: Official Academic Evaluation Report. Self-reported hours and peer feedback are observational indicators for human instructor evaluation, not algorithmic grades or proof of misconduct.';

  const headers = [
    'Project ID',
    'Project Name',
    'Course',
    'Student Name',
    'Student Email',
    'Role in Team',
    'Claim ID',
    'Claim Title',
    'Related Task',
    'Self-Reported Hours (Est)',
    'Evidence Type',
    'Evidence Value',
    'Peer Review Status',
    'Peer Reviewer Flag Reason',
    'Has Dispute',
    'Dispute Category',
    'Dispute Submitter',
    'Dispute Explanation',
    'Dispute Status',
    'Instructor Decision',
    'Instructor Written Rationale',
    'Audit Trail History Summary',
  ];

  const rows: string[][] = [];

  // Map each member and their claims
  const memberMap = new Map(project.members.map((m) => [m.name.toLowerCase(), m]));

  if (project.claims.length === 0) {
    // If no claims exist yet, still record project & member roster rows
    project.members.forEach((member) => {
      rows.push([
        project.id,
        project.name,
        project.course,
        member.name,
        member.email,
        member.role,
        'N/A',
        'No claims logged',
        'N/A',
        '0.0',
        'none',
        'N/A',
        'N/A',
        'N/A',
        'No',
        'N/A',
        'N/A',
        'N/A',
        'N/A',
        'N/A',
        'N/A',
        'N/A',
      ]);
    });
  } else {
    project.claims.forEach((claim) => {
      // Find clean author name
      const cleanAuthorName = claim.author.replace(/\s*\(You\)\s*/i, '').trim();
      const member = memberMap.get(cleanAuthorName.toLowerCase());

      // Find any dispute related to this claim
      const relatedDispute = (project.disputes || []).find((d) => d.claimId === claim.id);

      const historySummary = relatedDispute
        ? relatedDispute.history
            .map((h) => `[${h.timestamp}] ${h.actorName} (${h.actorRole}): ${h.notes || h.action}`)
            .join(' | ')
        : 'N/A';

      rows.push([
        project.id,
        project.name,
        project.course,
        cleanAuthorName,
        member?.email || 'N/A',
        member?.role || 'member',
        claim.id,
        claim.title,
        claim.taskTitle || 'General',
        claim.selfReportedHours.toFixed(1),
        claim.evidenceType,
        claim.evidenceValue || 'N/A',
        claim.status,
        claim.flagReason || 'N/A',
        relatedDispute ? 'Yes' : 'No',
        relatedDispute?.category || 'N/A',
        relatedDispute?.submittedByUserName || 'N/A',
        relatedDispute?.explanation || 'N/A',
        relatedDispute?.status || 'N/A',
        relatedDispute?.decision?.decision || 'N/A',
        relatedDispute?.decision?.rationale || 'N/A',
        historySummary,
      ]);
    });
  }

  const csvLines = [
    `# ${DISCLAIMER}`,
    `# Generated for Project: "${project.name}" (Code: ${project.invitationCode})`,
    headers.map(sanitizeCsvCell).join(','),
    ...rows.map((row) => row.map(sanitizeCsvCell).join(',')),
  ];

  return csvLines.join('\r\n');
}

/**
 * Initiates a browser download of the CSV report file.
 */
export function downloadCsvReport(project: Project): void {
  const csvContent = generateProjectReportCsv(project);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const safeFilename = project.name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-');

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `fairness-report-${safeFilename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
