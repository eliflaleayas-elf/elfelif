# Security Specification — Kudüs Ben'im Portal

## 1. Data Invariants
1. **Single-Teacher Write Authority**: Only the verified teacher (`eliflaleayas@gmail.com` with `email_verified == true`, or a pre-registered `/admins/{uid}` document) may create, update, or delete documents in `students`, `games`, `wisdomItems`, or `announcements`.
2. **Public Read Transparency**: All visitors (including unauthenticated students/parents arriving from WhatsApp or GitHub Pages) can read non-PII project collections (`students`, `games`, `wisdomItems`, `announcements`) without modifying anything.
3. **Zero PII Exposure**: Student documents store only first name / classroom label, project status, attendance counts, and classroom notes — never email, phone, or home address. Admin allowlist documents (`/admins/{uid}`) are strictly self-readable and client-immutable.
4. **Strict Schema & Size Bounds**: Every document enforces exact key allowlists (`hasAll` + `hasOnly`), string length limits matching `firebase-blueprint.json`, numeric range bounds, enum checks, HTTPS-only game links, immutable `createdAt`, and server-enforced `request.time` timestamps.
5. **Path Variable Hardening**: Every single-document operation validates `{id}` matches `^[a-zA-Z0-9_\-]+$` with length `<= 128`.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Student Creation**: Anonymous visitor attempts `create` on `/students/fake-1` with valid student fields.
2. **Non-Admin Authenticated Student Mutation**: Signed-in user `student@gmail.com` (`email_verified: true`) attempts `update` on `/students/aziz` to flip status to `devam`.
3. **Email Spoofing Attack**: Signed-in user claiming `email: 'eliflaleayas@gmail.com'` with `email_verified: false` attempts `create` on `/students/spoofed`.
4. **Shadow Field Injection on Student**: Admin attempts `create` on `/students/test1` including an undeclared ghost field `{ "isSuperAdmin": true }`.
5. **Identity Spoofing (`updatedBy` Mismatch)**: Admin attempts `create` on `/students/test2` with `updatedBy: "someone-else-uid"` instead of `request.auth.uid`.
6. **Client Timestamp Tampering**: Admin attempts `create` on `/students/test3` with a backdated `createdAt` (`!= request.time`).
7. **Immutable `createdAt` Tampering on Update**: Admin attempts `update` on `/students/aziz` modifying `createdAt`.
8. **Resource Poisoning via Oversized Document ID**: Admin attempts `create` on `/students/` + 200-character ID string.
9. **Value Poisoning via Oversized String**: Admin attempts `update` on `/students/aziz` with a 10,000-character `note`.
10. **XSS / Unsafe Protocol Injection in Game URL**: Admin attempts `create` on `/games/xss1` with `url: "javascript:alert(1)"`.
11. **Self-Assigned Admin Escalation**: Regular user attempts `create` on `/admins/{theirUid}` with `{ "role": "admin" }`.
12. **Admin Record PII/Role Scraping**: Regular user attempts `get` or `list` on `/admins/{otherUid}` or `/admins`.
