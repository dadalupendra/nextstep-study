# NextStep Study cross-platform security checklist and test plan

STATUS: REVIEW BRANCH ONLY. Security controls described below are NOT evidence of a completed penetration test, secure production release, signed app, configured MFA or deployed privileged backend.

## Scope and non-duplication

Canonical JLPT learning code and data remain in N1–N5, mobile-app, exams and related HTML/CSS/JS. Cross-platform wrappers package those same assets; the original Expo/Supabase prototype is retained, not silently migrated or launched as the same Firebase account base.

## Secure architecture: before public release

- [ ] Determine whether native rollout will use only the Firebase web account system, and audit any account migration from the existing Expo Supabase prototype. Do not duplicate users or mix two identity providers without explicit consent and migration rules.
- [ ] Deploy Firebase Firestore rules after **emulator tests**. End users can see only their profiles; verified MFA-protected owner/admin may list registered accounts; moderators cannot list private profiles.
- [ ] Require verified email for staff. Configure Firebase Identity Platform TOTP and confirm the TOTP claim in owner/admin ID tokens. Never treat a visible dashboard button as authorization.
- [ ] Configure Firebase anti-abuse, rate limits, email enumeration protection, security alerts and App Check. Review Firebase/Identity Platform cost limits.
- [ ] Keep privileged operations on Firebase Cloud Functions, using Firebase Admin SDK only there, fresh sessions for mutations, strict input validation, owner protections and append-only audit intent records.
- [ ] Verify disabled/revoked Firebase accounts cannot issue privileged requests. Monitor function quotas and Firestore usage.
- [ ] Provision the owner role only through a trusted console/operator process. Keep a documented recovery process with independent authorization, backup MFA methods and periodic review of staff roles.
- [ ] Do not expose passwords, refresh tokens, TOTP secrets, signing keys or service account files in repository, logs, analytics, reports, crash traces or user exports.
- [ ] Enable privacy-safe backups with restricted access and at-rest encryption. Test restore and deletion, including external backups and user-owned data in other services.
- [ ] Make Native mobile auth use reviewed OS secure storage and a Firebase-native integration. Current Capacitor browser persistence is a **release blocker** for account-enabled native apps.
- [ ] Configure and test OAuth redirect/deep-link behavior independently on Android, iOS and Tauri. Google/Apple sign-in is not validated in the native wrappers.
- [ ] Review CSP across ALL pages. The original site still uses inline scripts; the desktop CSP permits unsafe-inline. Refactor to strict nonces or external scripts and test source compatibility. HTML sanitization, URL validation and content-escaping tests are required for XSS prevention.
- [ ] Disable unnecessary Tauri capabilities/plugins, remote navigation privileges, Android mixed content and insecure HTTP requests. Review dependency lockfiles, software supply chain and signing.
- [ ] Configure HTTPS; security headers like CSP/HSTS require a hosting/proxy solution if GitHub Pages cannot set custom headers. Tauri CSP is not a substitute for web server response headers.
- [ ] Deploy a privacy policy, transparent retention/contact policies and Terms of Use, obtain necessary consent, and review applicable data protection and app-store requirements. The present Terms are a draft pending legal review.
- [ ] Consider storage encryption for sensitive local notes, accessible interfaces, secure backup, key rotation, anomaly monitoring and incident response procedures.
- [ ] Never promise 100% security: publish known risks and retest after significant changes.

## Permissions to test

User: own profile only. Moderator: announcement editing only. Admin: list accounts and suspend/reactivate nonstaff; MFA required. Owner: fresh MFA login for user delete/MFA reset/staff roles/settings/audit. Owner transfer is manual, not a public/client action. Do not implement owner promotion in frontend code.

## Automated checks

1. Validate staged static directory and native config: run Node 22 scripts/build-cross-platform.mjs, then node scripts/check-cross-platform.cjs.
2. Syntax-check source scripts: node --check auth/client.js, account/mfa.js, admin-users/controls.js, backend/admin-functions/index.js, plus existing static site scripts.
3. Validate JSON configs and GitHub Actions YAML. Lock dependency tree after review, and run npm audit at least on release candidates; document false positives and fixes.
4. Run existing GitHub Pages regression checks for all N1–N5 books and 20 papers per level. Confirm all original IDs, routes, translations, listening/reading content, quizzes and progress survive the packaging.
5. Test Firebase Security Rules with Firebase emulator and two ordinary users, plus moderator/admin/owner users with and without MFA; assert every unauthorized read/write is rejected.
6. Call every privileged backend function with unauthenticated, expired/revoked, non-MFA, non-owner and malformed requests; verify access denial and audit trails.
7. Validate registration/email verification/password reset/Google OAuth/Apple OAuth (where configured), sign-out and forced refresh expiration. Do not claim optional OAuth works until completed.
8. Exercise accessibility: keyboard-only, VoiceOver/TalkBack, labels, text sizing, dark mode and mobile tablet layout.
9. Test offline start, airplane mode, network recovery, malformed remote data, app upgrades and storage cleanup.
10. Install Android debug APK and desktop previews on test devices. Build iOS simulator on Xcode. Test real signed iOS device separately before store release.
11. Run static analysis, OWASP MASVS review and external security review before release. Confirm local files, backup exports, role docs, telemetry and PII are protected.

## Known limitations (as of this branch)

- Workflows and backend source are committed but have NOT been verified building or deployed. Do not claim APK, IPA, AAB, executable or app store release exists.
- Existing Expo mobile prototype uses a separate optional Supabase backend. Cross-platform wrappers do not share its local data, sessions or IDs.
- Native secure token storage is not implemented for the Capacitor Firebase JS SDK. App-store OAuth flow is not completed.
- Firebase Functions require Blaze billing. Firebase MFA Identity Platform may cost money. Apple and Google distribution fees apply.
- Maintenance/feature flags and managed content are server-stored only; public GitHub Pages HTML is not controlled by these switches.
- Export is a per-page user-metadata download, not a complete encrypted database backup.
- GitHub Pages cannot guarantee production HTTP response headers needed for a comprehensive CSP/HSTS deployment.
- No full security audit or real-device release validation has been performed.

## Release decision

Only publish account-enabled mobile or desktop distributions after the relevant risks above are resolved, Firebase backend and security rules are configured, and test evidence has been reviewed. A passing GitHub Actions artifact build proves only that the selected project can compile on a runner; it does not prove security or correct behavior.
