# NextStep Study privileged Firebase administration (not deployed)

This is an **optional server-only Firebase Cloud Functions** backend for the EXISTING Firebase web accounts. It does not duplicate the sign-in database, replace existing learner pages, or use the separate native-expo Supabase project.

## Before enabling (owner actions required)

1. Confirm ownership of the existing nextstep-study Firebase project and secure its Google Cloud/Firebase administrators. Never publish a service account, admin private key, OAuth client secret, signing key or password.
2. Enable Firebase Authentication Email/Password and Google only where appropriately configured, require verified emails, set password and IP abuse protections, enable email-enumeration protection and App Check where applicable.
3. Upgrade Firebase Authentication to Identity Platform if needed, enable TOTP MFA for staff, test Auth sign-in on the web. MFA enrollment UI is added on existing /account/; a six-digit TOTP challenge is handled by existing auth/client.js. The TOTP secret is not saved by NextStep.
4. Sign up as an ordinary account and verify your email. In Firestore Console, manually create the trusted owner document in staff_roles using YOUR real Firebase Auth UID. Fields: role (string) owner; enabled (boolean) true. **Only a trusted console operator can bootstrap or transfer owner**; never let arbitrary sign-ups assign owner.
5. Keep existing admins/<your Firebase UID> enabled true if you use the legacy read-only directory. To activate staff-owned directory reads, publish the repo's updated auth/firestore.rules after an emulator test. Only MFA-verified owner/admin users can list profiles under the new rules.
6. Firebase Functions require a Blaze billing plan; set budget alerts, quotas and regions before deploying. From backend/admin-functions run: npm install, npx firebase login, npx firebase use --add, and npx firebase deploy --only functions. Select the VERIFIED project and review its cloud billing. This source code is not a live backend.
7. On the existing /admin-users/ route, the new controls load using the same Firebase signed-in account. Roles, MFA, current session, request rate and permissions are verified SERVER-SIDE by the callable functions. If deployment/permissions fail, no fake success is shown.
8. Independently test privileged requests using other accounts, revoked tokens and client-generated HTTP requests before opening staff tools to actual users.

## Roles and permissions

- User: own Firestore profile, no staff tools.
- Moderator: read/change managed announcement content; cannot manage accounts or delete content.
- Admin: MFA-verified listing and suspend/reactivate for ordinary users and managed content.
- Owner: MFA-verified, recent login required for user deletion, MFA reset, role assignment (admin/moderator/user), feature flags, maintenance flag, content, and audit logs. Owner cannot change another owner or itself via the API. Owner creation/transfer is intentionally console-only.

All account mutations are logged with actor UID, role, action, target UID, status and timestamps; no passwords are recorded. Administrative rate limits use a Firestore transaction per actor/action (not a substitute for provider anti-abuse controls). Delete covers the Firebase Auth user and this app's profile/role/legacy-admin docs; separate services, external backups and audit retention need separate deletion procedures. Some operations are not atomic across Firebase Auth and Firestore.

## What is NOT yet operational

- No Cloud Functions deployment, owner bootstrap, MFA enablement or security-rules publication has been verified. Firebase Functions can generate charges even within a generally no-cost quota.
- Managed content and app-settings documents are saved server-side, but the **static public learning pages do not yet enforce maintenance mode or display managed announcements**. Treat these as stored controls, not working live-site restrictions. Public static GitHub Pages study assets cannot be made private merely with a front-end maintenance toggle.
- Export button downloads only the currently displayed user metadata JSON, not a full Firestore/Auth encrypted backup. For real backups, configure Google Cloud export/retention and protect access and encryption keys outside source code.
- Current Firebase JavaScript SDK does not implement a native Keychain/Keystore bridge in the Capacitor WebView. Do not ship native account login as a production-secure feature yet.
- Password reset and social-provider account recovery need separate operational tests and UX review; do not confuse a UI button with a configured and working email delivery pipeline.

## Security tests required

1. Firebase Emulator Security Rules: anonymous/ordinary users cannot list or read others' profiles, staff roles, audit or rate-limit documents. Owner/admin staff list is permitted only after TOTP sign-in.
2. Firebase Callable integration tests: reject missing auth, unverified email, old auth_time, missing MFA, disabled account, revoked sessions, nonstaff users, invalid UIDs, unauthorized role changes, owner/self-target, oversized content, excessive requests.
3. Auth lifecycle: verified email sign-in, TOTP enrollment and challenge, password reset, lockout/enumeration protection, token expiry, session revocation, account deletion.
4. Audit: successful and failed actions leave audit events; backup/retention and failed partial deletes are tested.
5. Content: save only text, render using textContent not innerHTML, guard IDs and lengths.
6. Ensure the function service account has minimum necessary IAM roles; monitor quotas and alerts; confirm no credentials accidentally committed.

No software is unhackable or 100% secure. See SECURITY-CROSS-PLATFORM.md for app-wide release blockers.
