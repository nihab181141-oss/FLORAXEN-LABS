# Floraxen Labs CMS & Security Specification

## 1. Data Invariants
1. **Strict Two-Admin Google Allowlist**: Only `floraxenlabs@gmail.com` and `nihabalmahjabin@gmail.com` with `request.auth.token.email_verified == true` can read private collections (`cms_drafts`, `revisions`, `cms_media`, `admin_logs`, `consultations`, `contact_messages`, `free_audits`, `newsletter_subscribers`, `users`) or mutate any CMS resource.
2. **Draft Isolation & Published Projects**: Working drafts (`cms_drafts/{pageId}`) and revision history (`cms_pages/{pageId}/revisions/{revId}`) are never readable by anonymous visitors or non-allowlisted Google accounts. Public visitors may only read `cms_pages/{pageId}` when `resource.data.status == 'published'`, `projects/{projectId}` when `resource.data.published == true`, `cms_settings/{settingId}`, and `cms_pricing/{catalogId}`.
3. **Server Timestamp Integrity**: Every admin write to `projects`, `cms_pages`, `cms_drafts`, `revisions`, `cms_settings`, `cms_pricing`, `cms_media`, and `admin_logs` requires `updatedAt == request.time` / `createdAt == request.time` so clients cannot backdate or forge timelines.
4. **Immutable Audit & Revision Records**: `revisions/{revId}` and `admin_logs/{logId}` allow `create` only for allowlisted admins with `authorEmail`/`actorEmail == request.auth.token.email.lower()` and forbid client `update` or tampering (`delete` only on parent page deletion cleanup by admins if needed, otherwise immutable).
5. **Path ID & Payload Bounds**: Every document ID matches `^[a-zA-Z0-9_\\-]+$` (`<= 128` chars), and string fields enforce explicit `size()` limits. Project `url` values are strictly validated to `^https?://[^\\s]+$` and thumbnails to empty or `^https://[^\\s]+$`.
6. **Upload Constraints (`storage.rules`)**: Only allowlisted verified admins can write to `cms-media/*`, restricted to raster image MIME types (`image/png`, `image/jpeg`, `image/webp`, `image/gif`, `image/avif`) and `<= 5MB` (blocks SVG scripts & arbitrary binaries).

## 2. Adversarial "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated read/list of `cms_drafts`.
2. Signed-in non-allowlisted Google account (`attacker@gmail.com`, `email_verified: true`) attempting read/write on `projects`, `cms_drafts`, `cms_pages`, `cms_settings`, or `cms_media`.
3. Email spoofing: allowlisted email (`floraxenlabs@gmail.com`) with `email_verified: false` attempting any admin read or write.
4. Self-privilege escalation: non-allowlisted user writing `{ role: 'admin', email: 'floraxenlabs@gmail.com' }` into `/users/{theirUid}`.
5. Public visitor attempting `get` or `list` on a `cms_pages` document with `status: 'draft'` or a `projects` document with `published: false`.
6. Public visitor attempting `list` on `consultations`, `contact_messages`, `free_audits`, or `newsletter_subscribers`.
7. Shadow key injection (`isRootBypass: true` or extra undeclared keys) on `projects`, `cms_pages`, `cms_drafts`, `cms_settings`, or `cms_media`.
8. Document ID poisoning (`../../etc/passwd` or 500-char ID) on `cms_pages/{pageId}` or `projects/{projectId}`.
9. Forged client timestamp on `cms_drafts` or `projects` (`updatedAt` != `request.time`) or `javascript:` URL injection in `projects.url`.
10. Author spoofing: Admin A creating an `admin_logs` entry with `actorEmail` set to another email or exceeding 300 chars on `summary`.
11. Public client attempting to `update` or `delete` `cms_settings/global` or `projects/{projectId}`.
12. Public spammer attempting to attach oversized (> 20KB / shadow keys) payload or backdated timestamps on `contact_messages`.
