# NextStep Study — one original study website, three native packaging targets

This folder packages EXISTING N1–N5 HTML, CSS, JS, books, exams and onboarding. It does not create another learning database or copy new content into the GitHub source. The generated cross-platform/www folder is ignored.

## Existing architecture

- Original learning source: N1–N5, mobile-app, daily, exams, onboarding (static GitHub Pages and PWA).
- Existing web accounts: Firebase Authentication and Firestore, in the auth directory.
- Existing native-expo prototype: independent React Native application with optional Supabase login. It is retained unchanged, but do not launch its Supabase accounts alongside the Firebase packaging as though they are the same account system. Migration needs user consent and an audited plan.
- New packaging only: Capacitor for Android/iOS, Tauri for Windows/macOS/Linux.
- Privileged owner controls: backend/admin-functions (Firebase backend; not packaged into native apps).

## Run locally

From the cross-platform directory:

1. Install Node 22+ and run: npm install
2. Stage the original site: npm run prepare:web
3. Check staged assets: npm run check:web
4. Android: npx cap add android; npx cap sync android; open generated android folder in Android Studio. Debug APK: run gradlew assembleDebug from android folder.
5. iOS on a Mac: npx cap add ios; npx cap sync ios; open ios/App/App.xcworkspace in Xcode. Unsigned simulator build is not installable on a real iPhone.
6. Desktop: run python scripts/build-app-icons.py from repository root (Pillow required), then in cross-platform run npx tauri icon ../icons/icon-512.png --output src-tauri/icons, then npx tauri build.
7. Use the GitHub Actions cross-platform previews workflow for runner-produced artifacts. Workflows have NOT been demonstrated passing yet.

The build script stages the original website under www/nextstep-study/ to preserve its absolute /nextstep-study/ URLs. Static lesson assets are bundled; outside APIs, remote language translation, externally fetched source materials and OAuth require internet.

## Release boundaries

The generated debug Android APK, unsigned AAB and iOS simulator archive are NOT store-ready binaries. Tauri desktop builds may require signing and notarization. All release builds require physical-device testing, privacy review and operational signing credentials, none of which belong in this GitHub repository.

IMPORTANT: Current Firebase Web SDK token persistence in Capacitor WebView is browser storage, not iOS Keychain or Android Keystore. This does NOT yet satisfy the requirement for native secure token storage. Complete and audit a platform secure authentication bridge before releasing account-enabled native builds. OAuth pop-ups, callback domains and redirect/deep links also need independent native validation. The separate Expo prototype's SecureStore does not protect these wrappers.

Tauri has no shell/filesystem API permissions. The desktop CSP still allows inline scripts because the original learning source uses them; this remains a documented XSS risk to reduce by later refactoring. GitHub Pages does not support arbitrary custom HTTP security headers.

## Expected artifacts

- Android runner: debug APK plus unsigned AAB
- macOS runner: iOS simulator archive only
- Linux, Windows, macOS runners: Tauri native desktop bundles

GitHub Actions and preview artifact storage can be free within applicable quotas. Apple Developer Program is normally USD 99/year; Google Play developer registration is USD 25 one-time. Firebase Cloud Functions require a billing-linked Blaze project; Identity Platform MFA requires configuration and may have additional charges.

See backend/admin-functions/README.md and SECURITY-CROSS-PLATFORM.md at repository root for privileged backend deployment, audit and remaining risk.
