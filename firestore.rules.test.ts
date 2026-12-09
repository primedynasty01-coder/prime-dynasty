/**
 * Security Rule Verification Suite — Dirty Dozen Threat Payloads
 * Verifies rule invariants defined in security_spec.md against firestore.rules.
 */

export interface DirtyPayloadTestCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'get' | 'list';
  expected: 'PERMISSION_DENIED';
  description: string;
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: DirtyPayloadTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Create',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Anonymous/unauthenticated request must be rejected by isVerifiedUser()',
  },
  {
    id: 2,
    name: 'Unverified Email Access',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Authenticated user with email_verified: false must be rejected',
  },
  {
    id: 3,
    name: 'Identity Spoofing',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'User A attempting to write ownerId belonging to User B',
    payload: { ownerId: 'user_B_uid' },
  },
  {
    id: 4,
    name: 'Shadow Field Injection',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Payload with unexpected key isAdminApproved rejected by keys().hasOnly()',
    payload: { isAdminApproved: true },
  },
  {
    id: 5,
    name: 'Invalid Document ID',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Document ID containing disallowed characters rejected by isValidId()',
  },
  {
    id: 6,
    name: 'Oversized String Attack',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'customer > 300 chars or remarks > 4000 chars rejected by isBoundedString()',
  },
  {
    id: 7,
    name: 'Invalid Enum Injection',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'formType outside allowlisted 4 templates rejected',
    payload: { formType: 'unknown_form' },
  },
  {
    id: 8,
    name: 'Unbounded Array Attack',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'particularWork > 25 items or systems > 10 items rejected',
  },
  {
    id: 9,
    name: 'Timestamp Forgery',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Client-supplied timestamp not equal to request.time rejected',
  },
  {
    id: 10,
    name: 'Immutable Field Tampering',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Attempt to mutate ownerId or createdAt on existing document rejected',
  },
  {
    id: 11,
    name: 'Terminal State Bypass',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Non-admin technician updating a report whose existing status is submitted rejected',
  },
  {
    id: 12,
    name: 'Cross-Tenant PII Leak',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'Non-admin listing reports where resource.data.ownerId != request.auth.uid rejected',
  },
];
