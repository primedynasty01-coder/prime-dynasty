# Security Specification & Threat Model

## 1. Data Invariants
1. Every document in `/reports/{reportId}` must belong to an authenticated, email-verified user (`ownerId == request.auth.uid`), with `reportId` matching `^[a-zA-Z0-9_\-]+$` (max 128 chars).
2. `company`, `formKind`, `formType`, and `status` are strictly constrained to allowlisted enum values.
3. All string fields enforce explicit `maxLength` limits matching `firebase-blueprint.json` to prevent resource exhaustion ("Denial of Wallet").
4. `systems` array is capped at 10 items; `particularWork` is capped at 25 rows; `faultyParts` and `replacedParts` are each capped at 30 rows.
5. `createdAt` and `updatedAt` must equal `request.time` on creation; `createdAt` and `ownerId` are immutable on update, and `updatedAt` must equal `request.time` on update.
6. A report with `status == 'submitted'` is terminal for non-admin technicians (only an admin can re-open or update a submitted record).
7. Read (`get` and `list`) access is restricted strictly to the document owner (`resource.data.ownerId == request.auth.uid`) or verified bootstrapped admin (`primedynasty01@gmail.com` with `email_verified == true` or `/admins/{uid}` document).

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated create/read/list on `/reports`.
2. Unverified email user (`email_verified == false`) attempting to create or read `/reports`.
3. Identity spoofing: user A creating a report with `ownerId: "user_B"`.
4. Shadow field injection: creating a report with an extra unexpected key (`isAdminApproved: true`).
5. Invalid document ID: `/reports/bad..id$with/chars` or >128 char ID.
6. Oversized string attack: `customer` field > 300 chars or `remarks` > 4000 chars.
7. Invalid enum injection: `formType: "unknown_form"` or `status: "approved"`.
8. Unbounded array attack: `particularWork` with 50 rows (> 25 limit) or `systems` with 20 items (> 10 limit).
9. Timestamp forgery: `createdAt` set to a client-provided past timestamp instead of `request.time`.
10. Immutable field tampering: updating `ownerId` or `createdAt` on an existing report.
11. Terminal state bypass: non-admin technician attempting to modify a report whose existing `status` is `'submitted'`.
12. Cross-tenant PII leak / blanket list: non-admin user A attempting to `get` or `list` user B's reports without `where('ownerId', '==', userA)`.
