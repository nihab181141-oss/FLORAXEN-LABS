# Security Summary

**Reviewed Files**: 92
**Issues Resolved**: 10

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Email Header Control-Char Sanitization & Upstream Timeouts | `server/contactService.ts` | 127 | Single-line contact fields, email subjects, and `replyTo` headers collapsed newlines loosely, and outbound Resend, SMTP, and WhatsApp requests lacked timeouts. | High | Fixed | Added `cleanSingleLineText` (stripping CR/LF and ASCII control characters) across subjects, headers, and fields, `cleanMultilineText` for body copy, a 9-second `AbortController` timeout for Resend/WhatsApp HTTP requests, and 8–10s socket timeouts for SMTP transport. |
| Express Security Headers, JSON Error Handling & Dev Asset Fallback | `server.ts` | 14 | Express exposed `X-Powered-By`, returned raw HTML error pages on malformed JSON payloads, lacked baseline browser security headers, and returned `index.html` for missing static asset URLs in dev mode. | Medium | Fixed | Disabled `X-Powered-By`, added `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`, added a JSON `400` handler for malformed JSON payloads, enforced `distDir` prefix checks, and returned `404` for missing `/assets/`, `/brand/`, and `/images/` requests. |
| Stale SPA Shell Caching on Deployments | `vercel.json` | 48 | Cached `/index.html` responses could reference outdated hashed JavaScript chunks after deployments, leading to blank-screen chunk load failures. | High | Fixed | Configured `Cache-Control: no-store, no-cache, must-revalidate` specifically for `/index.html` while keeping long-lived immutable caching for hashed `/assets/*` bundles. |
| Strict Visitor Email Format Enforcement in Database Rules | `firestore.rules` | 29 | Public lead and newsletter write rules checked string length on `email` without verifying email syntax, allowing whitespace or malformed strings into lead records. | Medium | Fixed | Enforced `^[^\s@]+@[^\s@]+\.[^\s@]+$` matching on `email` inside `isValidConsultationLead`, `isValidInquiryLead`, and `isValidNewsletterSubscriber`, backed by unit test coverage in `firestore.rules.test.ts`. |
| Admin Mailto Link & Calendar Export Sanitization | `src/pages/admin/Messages.tsx` | 212 | Admin `mailto:` action links used unvalidated visitor email strings, and `.ics` calendar exports did not strip CR/LF/control characters or clamp malformed time digits. | Low | Fixed | Added `sanitizeEmailAddress` and `buildSafeMailtoHref` in `src/lib/sanitize.ts` for admin `Messages` and `Leads` `mailto:` actions, and hardened `downloadIcsEvent` in `UniversalInquiryForm.tsx`. |
| Inquiry Routing Mismatch (`quote` / `strategy`) | `src/components/forms/UniversalInquiryForm.tsx` | 187 | `UniversalInquiryForm` checked `'Request a Quote'` / `'AI Strategy Consulting'` while `<select>` options emitted `'quote'` / `'consulting'`, causing quote/strategy inquiries to route as generic contact inquiries. | Low | Fixed | Matched both slug option values and human-readable labels when deriving `inquiryType`. |
| Unsanitized HTML Rendering | `src/pages/BlogPost.tsx` | 210 | Blog article bodies were rendered through `dangerouslySetInnerHTML` from a raw HTML string. | High | Fixed | Replaced raw HTML injection with typed `sections` (`BlogSection[]`) in `src/data/blogPosts.ts` rendered cleanly via native React elements. |
| Missing HTTP Security Headers | `vercel.json` | 1 | Responses lacked Content-Security-Policy, HSTS, framing restrictions, and content-type sniffing protections. | Medium | Fixed | Configured strict `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`. |
| Async Request Cancellation & UI Timer Cleanup | `src/components/admin/ProjectFormModal.tsx` | 109 | Rapid modal closes, switches, or repeated thumbnail fetches could race and update stale modal state, and admin/form notice timers lacked unmount cleanup. | Low | Fixed | Added `AbortController` and sequence-token cancellation in `ProjectFormModal.tsx`, aligned `PublicProjectCard.tsx` initial image state, added `'projects'` breadcrumb labels, and cleared notice/copy timers on unmount. |
| Unvalidated Lead & Admin Guards | `src/pages/admin/AdminLayout.tsx` | 28 | Admin queries and auth hooks dereferenced `auth` and `db` without null checks, and public lead forms submitted unvalidated inputs. | Medium | Fixed | Added runtime null guards for `auth` and `db` across all admin pages and client forms, plus client-side email, phone, and URL validation prior to Firestore writes. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Role-Based Admin Access | `src/pages/admin/AdminLayout.tsx` | Verifies Firebase Authentication session state and checks the `users/{uid}` Firestore document for `role === 'admin'`, signing out non-admin accounts immediately. |
| Database Access Rules | `firestore.rules` | Restricts read, update, and delete permissions on `consultations`, `contact_messages`, `free_audits`, `newsletter_subscribers`, and `users` strictly to verified admins, and validates public lead payloads. |
| Server-Side SSRF & Protocol Protections | `server/previewCheckService.ts` | Validates URL schemes (`http:`/`https:` only), resolves hostnames, and rejects loopback, link-local, metadata, and private IPv4/IPv6 ranges before outbound requests. |
| Admin Search Engine Exclusion | `public/robots.txt` | Blocks crawlers from indexing `/admin/` and `/404`, paired with `<meta name="robots" content="noindex, nofollow, noarchive">` on admin and policy routes. |
| Safe External Link Attributes | `src/` | Verified every `target="_blank"` anchor across public and admin routes includes `rel="noopener noreferrer"`. |

## PoC Verification

### 1. Eliminating Raw HTML Script Execution in Blog Articles

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsanitized HTML Rendering |
| Impact | High |
| Affected File | `src/pages/BlogPost.tsx` |
| Test Scenario | Injecting `<img src=x onerror=alert(1)>` into a blog section payload |

#### How It Was Fixed
Removed `dangerouslySetInnerHTML` completely from `src/pages/BlogPost.tsx` and migrated `src/data/blogPosts.ts` to a typed union array (`heading`, `paragraph`, `list`, `callout`) rendered as escaped JSX text nodes.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Test payload `<img src=x onerror=alert(1)>` enters a blog `BlogSection` text property | Enters React render loop as plain string data |
| 2 | `BlogPost.tsx` switches on `section.type` and passes text as JSX children (`<p>{section.text}</p>`) | React automatically HTML-encodes special characters |
| 3 | Browser DOM renders literal text without creating DOM nodes or running inline handlers | **Handled Safely** |

#### Conclusion
**Fix Verified** - Blog articles no longer parse raw HTML strings, making script injection through post content impossible.

### 2. Missing Admin Role & Unconfigured Firebase Null Guard

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Null Guard & Role Enforcement |
| Impact | Medium |
| Affected File | `src/pages/admin/AdminLayout.tsx` |
| Test Scenario | Unauthenticated or non-admin user visiting `/admin/leads` or `/admin/messages` when Firebase is unconfigured or user lacks admin role |

#### How It Was Fixed
Added an early `if (!auth || !db)` check before subscribing to `onAuthStateChanged`, verified `userDoc.data().role === 'admin'` via Firestore before granting outlet access, and wired real sub-routes (`/admin/messages`, `/admin/settings`) under the protected `<AdminLayout />` wrapper.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request navigates to `/admin/messages` | Matched inside `<Route path="/admin" element={<AdminLayout />}>` |
| 2 | `AdminLayout` verifies `auth`/`db` existence and checks `users/{uid}.role === 'admin'` | Unconfigured state resolves safely; non-admin user is signed out (`isAdmin = false`) |
| 3 | `if (!user || !isAdmin)` triggers `<Navigate to="/admin/login" replace />` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Admin routes fail closed to the login screen without uncaught exceptions and verify Firestore role privileges before rendering administrative data.

### 3. Contact API Header Control-Character Stripping & Malformed JSON Error Handling

#### Summary
| Field | Value |
|---|---|
| Issue Type | Header Control-Character Stripping & Error Exposure |
| Impact | High |
| Affected File | `server/contactService.ts`, `server.ts` |
| Test Scenario | Submitting a contact payload containing `\r\nBcc: attacker@example.com` in the name/email field, or sending malformed JSON `{bad` to `POST /api/contact` |

#### How It Was Fixed
`cleanSingleLineText` collapses all CR, LF, and ASCII control characters into single spaces on single-line fields, subjects, and `replyTo` headers before building email or WhatsApp payloads. Additionally, Express `server.ts` catches `entity.parse.failed` errors from `express.json()` and returns a clean `400` JSON error instead of an HTML stack trace.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `POST /api/contact` receives malformed JSON `{bad` | Express JSON parser emits `SyntaxError` (`entity.parse.failed`) |
| 2 | Custom error middleware in `server.ts` intercepts parse failure before default HTML handler | Returns HTTP `400` JSON `{ ok: false, error: 'Invalid JSON payload.' }` |
| 3 | Valid JSON with `\r\nBcc:...` in `name` enters `sanitizeAndValidate` via `cleanSingleLineText` | Control characters are collapsed and `email` fails strict format checks or is sanitized cleanly |

#### Conclusion
**Fix Verified** - Malformed payloads cannot expose stack traces and single-line email headers cannot contain injected line breaks.

### 4. Firestore Email Format Validation Against Malformed Lead Payloads

#### Summary
| Field | Value |
|---|---|
| Issue Type | Insufficient Input Validation in Database Rules |
| Impact | Medium |
| Affected File | `firestore.rules`, `firestore.rules.test.ts` |
| Test Scenario | Attempting to create a `contact_messages` or `newsletter_subscribers` document with whitespace or `\r\n` inside the `email` field |

#### How It Was Fixed
Updated `isValidConsultationLead`, `isValidInquiryLead`, and `isValidNewsletterSubscriber` in `firestore.rules` to enforce `data.email.matches('^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$')`, and added regression test #15 in `firestore.rules.test.ts`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Client attempts `addDoc` to `contact_messages` with `email: "user@example.com\r\nBcc:evil@example.com"` | Rule evaluates `isValidInquiryLead(request.resource.data)` |
| 2 | `data.email.matches('^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$')` detects whitespace/control break | Rule returns `false` and Firestore rejects the write |

#### Conclusion
**Fix Verified** - Firestore denies unauthenticated writes containing invalid or whitespace-polluted email addresses directly at the database boundary.
