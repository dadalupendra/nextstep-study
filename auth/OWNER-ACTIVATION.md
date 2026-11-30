# Firebase admin activation (private owner action)

The repository has a `firebase.json` pointing at `auth/firestore.rules`. **Code alone does NOT enable the admin account**, and publishing the web site will NOT apply these Firestore rules.

### Steps in your own Firebase Console
1. Verify that `https://console.firebase.google.com/` contains a project you own. The public website currently references Firebase project `nextstep-study`; if that is not yours, do not deploy or bootstrap anything until you control the actual project.
2. Enable Firebase Authentication Google sign-in (or Email/Password), enable email verification and secure the account with MFA where available. Authorize the website domain `dadalupendra.github.io`.
3. Create Cloud Firestore, review and **publish** the rules in `auth/firestore.rules`. Optionally use Firebase CLI on a trusted local machine (requires owner sign-in): 
   ```sh
   npm install -g firebase-tools
   firebase login
   firebase deploy --only firestore:rules --project YOUR_VERIFIED_FIREBASE_PROJECT_ID
   ```
   A Firebase project name MUST be chosen by the owner and must match the project actually in use. Never upload Firebase service account JSON or private keys to the repository.
4. Visit the NEXTSTEP account page and sign in with your own **verified** Google/email identity. In Firebase Console → Authentication → Users, copy your own UID.
5. In Firestore Console, create exactly one `admins/<YOUR_AUTH_UID>` document with fields: `uid` (string equal to UID), `role` (string `owner`), `enabled` (boolean `true`). This is a trusted bootstrap step not accessible to public website code.
6. Open `/admin-users/` while signed in. Owner dashboard may now list consented users and grant `viewer`/`editor` roles to other registered accounts.
7. Test with a separate test user: it must NOT self-promote, read admin role records, or see other users' profiles. After revocation, it must lose admin access. Verify email-not-verified accounts have no admin privileges.

No developer name, email, phone, passport, address, password, UID or backend secret should be committed to public GitHub.

**Current limitation:** Website uses Firebase; native Expo cloud login is an optional, separate Supabase implementation. A shared owner identity across both apps is not available until the backend is intentionally unified and tested.
