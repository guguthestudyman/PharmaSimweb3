# PharmaSim Firestore Security Specification (Phase 0)

## 1. Data Invariants
- All user data lives strictly under `/users/{userId}/...` and belongs exclusively to the authenticated, verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
- PII (`email`, `linkedProviders`) is isolated under `/users/{userId}/private/info` and readable/writable only by the verified owner.
- Every document enforces strict `ownerId == request.auth.uid`, valid ID format (`^[a-zA-Z0-9_\-]+$`, max 128 chars), strict schema key allowlists (`hasAll` + `hasOnly`), type & size limits on every string and bounded array, immutable `ownerId`/`createdAt`, and server-enforced timestamps (`request.time`).
- `customDrugs/{drugId}` validates nested `customSimulation` maps natively (target, cofactor, cellular flow, interaction mode, stage labels `<= 3`, colors, molecule shape) without client role escalation (`isFeaturedDocDrug == false`).

## 2. The "Dirty Dozen" Attack Payloads (Must All Return `PERMISSION_DENIED`)
1. Unauthenticated read or write to `/users/uid1/customDrugs/drug_1`.
2. Authenticated user `uid2` reading/listing `/users/uid1/favorites`.
3. Authenticated user writing `/users/uid1/private/info` with `email_verified == false`.
4. Spoofing `ownerId: "uid_victim"` inside payload created under `/users/uid_attacker/drugNotes/aspirina`.
5. Injecting a shadow/ghost field (`isAdmin: true` or `role: "ADMIN"`) into `/users/uid1`.
6. Escalating `isFeaturedDocDrug: true` on a user-created `/users/uid1/customDrugs/ai_x`.
7. Mutating `ownerId` or `createdAt` during an `update` on `/users/uid1/customDrugs/ai_x`.
8. Submitting a client-forged timestamp (`createdAt: "2020-01-01T00:00:00Z"`) instead of `request.time`.
9. Injecting a 1.5KB poison ID into path `{drugId}` or passing `customSimulation.stageLabels` with >3 elements or non-string element 0.
10. Injecting oversized string (`> 4000` chars) into `drugNotes/{drugId}.content`.
11. Writing an invalid `therapeuticArea` or `doseFactor > 5` into `savedSimulations`.
12. Accessing any undeclared collection path `/admin/config` or `/publicDrugs/x` (caught by top-level default deny).
