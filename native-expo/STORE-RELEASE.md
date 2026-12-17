# NEXTSTEP Study — Google Play / Apple App Store release plan
Updated 2026-11-30 · **Status: source ready for store-build setup; NOT store-approved or published.**

## Owner-selected release preferences (non-sensitive)
- Developer enrollment type: **Individual / Personal**.
- Launch pricing: **Free initially**; future premium subscriptions or in-app products are possible after store-approved billing integration and consent. **Important:** Google Play does not permit switching a previously published free app into a paid-download app. Keep the app download free and add compliant in-app billing later, or create a separately identified paid app after review.
- Availability goal: **Worldwide**, subject to per-country store availability, rights and compliance checks.
- Developer account country of residence: **TO BE CONFIRMED**. Nationality and actual residence must not be conflated when enrolling.
- Individual seller/developer name: owner's legal name as verified in Google Play / Apple. Do not publish personal contact info or use a public GitHub file as identity proof.
- Admin model: **Single Primary Admin (app owner)** with ability to invite/add additional admins in the future. Enforce role-based permissions, least privilege, invitation approval, and audit logs before enabling other admin accounts. Owner alone can grant/revoke admin rights; this is a design requirement, not a claim that the backend is deployed.
- Personal contact details and identity documents MUST NOT be committed to this public repository.

## What already exists
- Web learning platform: `https://dadalupendra.github.io/nextstep-study/`.
- Native Expo / React Native app under `native-expo/`: offline notes, cards, timer, planner, local stats and settings; online N1–N5 and Korean book via restricted HTTPS WebView.
- App identifiers currently configured as `com.nextstepstudy.mobile` for both Android/iOS. **Confirm you own and want to keep these IDs before the first store registration**; they become hard to change after publishing.
- EAS `preview` => Android APK for testers. EAS `production` => Android AAB and iOS distributable build. GitHub Actions workflow can invoke these builds manually, without auto-publishing.
- Store listing, account enrollment, app signing, physical-device testing and production approval are NOT done.
- **Unified accounts are NOT implemented:** web admin/auth uses Firebase while the native app's optional cloud account uses Supabase. Until one audited auth system is chosen, native and web login/admin roles cannot be assumed to synchronize. Do not promise shared admin control in store listings.

## Owner prerequisites (cannot be executed using this repository alone)
1. Create and verify your personal/business **Google Play Console** account ($25 USD one-time, subject to local payment) at https://play.google.com/console/.
2. Create and verify **Apple Developer Program** membership ($99 USD/year, region-dependent) at https://developer.apple.com/programs/enroll/ and configure App Store Connect.
3. Open an **Expo account** at https://expo.dev/, link the project: `cd native-expo && npx eas-cli login && npx eas-cli init`. This establishes `extra.eas.projectId` and the Expo project owner. No Expo identity is invented in this repository.
4. Confirm unique app/package identifiers, developer display name, support contact email, signing credentials, privacy disclosures and app ownership.
5. Add real **production app icons**, Android adaptive icon and splash images before submitting. Verify readability on devices. Do not copy a third-party brand's logo.
6. Verify the Android `targetSdkVersion` produced by Expo meets the current Google Play requirement (as of Nov 2026, **API 36+** for new standard phone/tablet apps). Expo SDK compatibility must be checked before building.
7. Create truthful app metadata, screenshots captured from the **running actual app**, content/age-rating questionnaires, Google Play Data safety and Apple App Privacy details, support URL, privacy policy, and reviewer access (if login is enabled).
8. Audit permissions and external services (Supabase auth only if actively enabled; online lessons and translation providers; any analytics or crash reporter if later added). Complete the store declaration based on actual production behavior, not a template.
9. Test the **real** Android APK and iOS TestFlight build on supported physical devices; check login, sign-out, data deletion, loading/error behavior, link navigation, app lifecycle, timer persistence, offline state and voice/reading content.
10. New Google Play **personal** developer accounts generally require a closed test with **12 testers continuously opted in for at least 14 days**, then approval for production access. See official rules before launch.
11. Apple review requires meaningful native functionality: a mere website wrapper may be rejected under App Review Guideline 4.2. The existing native timer, notes, planner and flashcards should be demonstrably functional.
12. Submit only after owner review and consent; store approval depends on Google/Apple.

## Build steps — Windows is supported for the cloud-build client
```powershell
git clone https://github.com/dadalupendra/nextstep-study.git
cd nextstep-study/native-expo
npm install
npm run check
npx expo install --check
npx eas-cli login
npx eas-cli init
npx eas-cli build --platform android --profile preview
# After testing and store readiness:
npx eas-cli build --platform android --profile production
npx eas-cli build --platform ios --profile production
```

The initial `eas init` and credential setup may be interactive. Only the owner can authorize store signing; never commit credentials, private keys, keystores, Apple API key files or `.env` secrets. Configure `EXPO_TOKEN` as a GitHub Actions *secret* only if you enable cloud CI. Run **Actions → Build NextStep mobile store binaries (manual)**. Start with `android / preview`. Binary links appear in your Expo project, not in GitHub Pages.

## Store submissions (after ready and tested)
- Google Play: create app, fill requirements, upload signed AAB to Internal / Closed testing, satisfy tester/production-access rules, then request publication.
- Apple: create App Store Connect record, choose bundle ID, use TestFlight to test uploaded IPA, fill screenshots and disclosures, then submit version for App Review.
- Expo supports `npx eas-cli submit --platform android --profile production` / `--platform ios --profile production` after each store account and credentials are configured. Submission **does not mean store approval**.
- Native **binary** releases always require new distribution. Website edits will show in WebView when online, but adding native screens, SDKs or permissions needs a newly signed store build. Configure `expo-updates` only after linking Expo project and verifying runtime/version constraints; an in-app roadmap is not binary auto-update.

## Preflight checklist (must be real-world tested)
- [ ] Android AAB and tester APK build; both install and launch.
- [ ] iOS production build and TestFlight review install.
- [ ] Store console/developer enrollment, identity verification and payment.
- [ ] Unique package/bundle IDs locked with owner approval.
- [ ] Dedicated production icon/screenshots and age rating.
- [ ] API 36+ target SDK and latest store policies verified.
- [ ] No crash in onboarding, JLPT N1–N5, Korean, exam, flashcards, note edit, timer.
- [ ] Airplane mode gracefully shows local features while online book displays a useful error.
- [ ] Privacy, permissions, accounts, account deletion, data safety, licenses reviewed.
- [ ] TestFlight/closed-test feedback resolved.
- [ ] Store review and final owner release decision.

## Official references
- Play Console: https://support.google.com/googleplay/android-developer/answer/6112435
- Play testing: https://support.google.com/googleplay/android-developer/answer/14151465
- Android target API: https://developer.android.com/google/play/requirements/target-sdk
- Apple membership: https://developer.apple.com/programs/enroll/
- App Review: https://developer.apple.com/app-store/review/guidelines/
- Expo build: https://docs.expo.dev/build/setup/
- Expo submissions: https://docs.expo.dev/deploy/submit-to-app-stores/

## नेपाली सारांश
अहिले app को React Native code र Build Pipeline तयार पारिएको छ। तर Play Store/App Store मा **प्रकाशित भएको छैन**। तपाईंको नाममा Google Play ($25 एक पटक), Apple Developer ($99 प्रति वर्ष), Expo Account, वास्तविक icons, screenshots, privacy forms, testers र approval चाहिन्छ। पहिला APK बनाएर Android मा र iOS मा TestFlight मार्फत जाँच्नुपर्छ। यी account/approval को काम मालिकले मात्र गर्न सक्छ। 
