/** User roles in the system. */
export const Role = {
  CITIZEN: 'CITIZEN',
  OFFICER: 'OFFICER',
  DEPT_ADMIN: 'DEPT_ADMIN',
  REVIEWER: 'REVIEWER',
  CONTRACTOR: 'CONTRACTOR',
} as const;
export type Role = (typeof Role)[keyof typeof Role];

/** Granular permissions assignable to municipal offices and staff accounts. */
export const StaffPermission = {
  VIEW_QUEUE: 'VIEW_QUEUE',
  UPDATE_STATUS: 'UPDATE_STATUS',
  RESOLVE_COMPLAINT: 'RESOLVE_COMPLAINT',
  REVIEW_FLAGGED: 'REVIEW_FLAGGED',
  SPLIT_CLUSTER: 'SPLIT_CLUSTER',
  MANAGE_CONTRACTORS: 'MANAGE_CONTRACTORS',
  MANAGE_OFFICES: 'MANAGE_OFFICES',
  MANAGE_USERS: 'MANAGE_USERS',
  EXPORT_REPORTS: 'EXPORT_REPORTS',
} as const;
export type StaffPermission = (typeof StaffPermission)[keyof typeof StaffPermission];

export const STAFF_PERMISSION_LABELS: Record<StaffPermission, { label: string; description: string }> = {
  VIEW_QUEUE: { label: 'View Complaint Queue', description: 'Access assigned and department grievance queues' },
  UPDATE_STATUS: { label: 'Update Status', description: 'Transition complaint workflow states and add notes' },
  RESOLVE_COMPLAINT: { label: 'Resolve & Upload Proof', description: 'Mark grievances resolved with geo-verified proof photos' },
  REVIEW_FLAGGED: { label: 'Review Flagged Cases', description: 'Approve, reject, merge, or reroute flagged complaints' },
  SPLIT_CLUSTER: { label: 'Split Duplicate Clusters', description: 'Detach mistakenly merged complaints from clusters' },
  MANAGE_CONTRACTORS: { label: 'Manage Contractors', description: 'Verify contractors and oversee repair projects' },
  MANAGE_OFFICES: { label: 'Manage Offices', description: 'Create, edit, revoke, and delete municipal offices' },
  MANAGE_USERS: { label: 'Manage Staff & Permissions', description: 'Edit staff roles, office assignments, and permissions' },
  EXPORT_REPORTS: { label: 'Analytics & CSV Export', description: 'View analytics dashboards and download grievance CSVs' },
};

export const DEFAULT_ROLE_PERMISSIONS: Record<Role, StaffPermission[]> = {
  CITIZEN: [],
  CONTRACTOR: [],
  OFFICER: [
    StaffPermission.VIEW_QUEUE,
    StaffPermission.UPDATE_STATUS,
    StaffPermission.RESOLVE_COMPLAINT,
  ],
  REVIEWER: [
    StaffPermission.VIEW_QUEUE,
    StaffPermission.REVIEW_FLAGGED,
    StaffPermission.SPLIT_CLUSTER,
    StaffPermission.EXPORT_REPORTS,
  ],
  DEPT_ADMIN: Object.values(StaffPermission),
};

/** Complaint lifecycle statuses (see design.md §8 state machine). */
export const ComplaintStatus = {
  SUBMITTED: 'SUBMITTED',
  ANALYZING: 'ANALYZING',
  NEEDS_REVIEW: 'NEEDS_REVIEW',
  ROUTED: 'ROUTED',
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
  REOPENED: 'REOPENED',
  LINKED_DUPLICATE: 'LINKED_DUPLICATE',
} as const;
export type ComplaintStatus = (typeof ComplaintStatus)[keyof typeof ComplaintStatus];

/** Grievance category codes (FR-6.1). */
export const CategoryCode = {
  SANITATION: 'SANITATION',
  ROADS: 'ROADS',
  WATER: 'WATER',
  ELECTRICITY: 'ELECTRICITY',
  STREET_LIGHTING: 'STREET_LIGHTING',
  TRAFFIC: 'TRAFFIC',
  PARKS: 'PARKS',
  PUBLIC_HEALTH: 'PUBLIC_HEALTH',
  STRAY_ANIMALS: 'STRAY_ANIMALS',
  ENCROACHMENT: 'ENCROACHMENT',
  OTHER: 'OTHER',
} as const;
export type CategoryCode = (typeof CategoryCode)[keyof typeof CategoryCode];

/** Source of the uploaded image (FR-2.2). */
export const MediaSource = {
  CAMERA: 'CAMERA',
  GALLERY: 'GALLERY',
} as const;
export type MediaSource = (typeof MediaSource)[keyof typeof MediaSource];

/** Stages of the analysis pipeline (design.md §3). */
export const AnalysisStage = {
  INGEST: 'INGEST',
  FINGERPRINT: 'FINGERPRINT',
  METADATA: 'METADATA',
  FORENSICS: 'FORENSICS',
  EMBEDDING: 'EMBEDDING',
  VLM: 'VLM',
  DUPLICATES: 'DUPLICATES',
  TRUST: 'TRUST',
  ROUTING: 'ROUTING',
  NOTIFY: 'NOTIFY',
  DONE: 'DONE',
  FAILED: 'FAILED',
} as const;
export type AnalysisStage = (typeof AnalysisStage)[keyof typeof AnalysisStage];
