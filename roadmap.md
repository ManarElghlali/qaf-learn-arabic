# Quiz feedback sounds
- [x] Create two original soft 3.2-second chimes and bundle them with CDN fallbacks.
- [x] Add instant correct/wrong feedback to all quiz modes and the onboarding quiz, without changing scoring.
- [x] Verified correct/wrong playback at 3.2 seconds and quiet volume, Continue interruption, all quiz modes/onboarding tests; 125 tests pass.

# Next Codemagic store builds
- [x] Set iOS version 1.0 build 11 and Android version code 11, retaining Android version name 1.0.2.
- [x] Production-mode native bundle verified: all 310 bundled recordings match byte-for-byte (295 files + 15 embedded clips), preview unlock marker absent, 130 regression tests pass.
- [ ] Run signed iOS/Android workflows in Codemagic — requires access to the user's Codemagic account; store release remains manual.

# Security and cost controls (Nov 19)
- [x] Enforce the 5 free lifetime checks in the live app now (user said "Right now").
- [x] AI spending budget ($50/month), daily cap, emergency off switch, admin report.
- [x] Idempotent checks, one active check per phone, capped retries, refunds for failed AI calls, timeouts.
- [x] Lock receipt diagnostics behind an admin key; cap diagnostic growth.
- [x] Free-check cap per network; document device-ID limits.
- [x] Subscription review (expiry, refund, revoke, restore, offline pass, transfers) and privacy disclosures.
- [x] Tests: concurrency, budget shutdown, blocked diagnostics, subscriptions, pronunciation flow, build.
- [x] Shared-network limit message in English and Arabic (option A).
- [ ] Publish remaining protections — waits on explicit user approval (live site still shows purchase diagnostics until then); after publishing, recheck that the live diagnostics address refuses access.
- [ ] Optional: set QAF_ADMIN_TOKEN secret to use the admin monitoring endpoints.

# Reminders and store purchases
- [x] Fix daily reminder activation: no exact-alarm settings detour on Android, localized text, valid times only, error feedback, start-up permission sync; web switch flow checked in preview.
- [x] Treat cancelled Google/Apple purchase sheets as quiet cancellations; pending, store-unavailable and already-owned (auto-restore) handled. 93 tests passed.
- [x] Notification check row removed from Profile; Daily reminder turns on as soon as the phone reports permission (prompt reply raced with polling).
- [ ] Confirm reminders fire and a cancelled Play purchase stays quiet on real phones — needs rebuilt native apps. Reminder switch fix needs a new phone build (after iOS build 11 / Android version code 11 if those were already run).

# Onboarding and quiz adjustments
- [x] Reject silent reading recordings before upload; browser microphone hold/release stayed on word 1 with 0 correct and 0 checker requests. Six signal/result tests passed; existing teacher speech passes decoding. Full suite: 74 passed.
- [x] Fix subscription spacing with a portalled dialog, enable Codemagic native test-store controls only, and center Premium locks. Checked English/Arabic on 375×667, 390×844 and 430×932; no clipping or browser errors. Public billing remains off.
- [x] Bump iOS to 1.0 (4) and Android build to 4; Codemagic configuration parses and preview build is clean.
- [ ] Verify rebuilt TestFlight microphone sensitivity and actual StoreKit Subscribe/Restore — requires physical iPhone and configured store products; no store upload or production publish performed.
- [x] Fix October 29 onboarding/Home spacing, dedicated pre-recommendation quiz, audio targets and RTL. Verified complete quiz/retry/celebration → recommendation → lesson, quiz Skip/Back, English/Arabic Home and Profile, 375×667 / 430×932 / 1280×1800 layouts with no quiz collisions or onboarding scroll space; 68 tests passed and preview build OK. Native safe areas/audio still need the rebuilt installed app.
- [x] Apply October 18 marked fixes: compact screen spacing, single Arabic labels, prominent optional first-quiz action and clean 3D open-book badge. Verified onboarding-to-Learn, loaded Arabic labels, small-phone free quiz list, 66 passing tests and preview build OK. Installed apps require rebuilding.
- [x] Apply the October 17 reference treatment to welcome, first quiz and shared app surfaces; verified quiz-to-lesson flow, English/Arabic layouts, no horizontal overflow, 66 passing tests and fresh preview build OK. Installed native appearance still needs a rebuilt app.
- [x] Add the existing matching illustration to Learn by listening and single-language path labels.
- [x] Use three free quiz formats; update copy and migrate existing completion by matching format.
- [x] Sample unique words for every quiz and 70% (rounded up) of each full Reading unit; 66 tests passed, latest preview build OK, and a complete six-target free quiz saved completion and opened Build the word without browser errors.

# Language and Sound Practice refinement
- [x] Add persistent English/Arabic selection without removing existing onboarding steps.
- [x] Centralize interface translations and RTL; add language choice in Profile. Existing English word meanings and legal documents remain explicitly English.
- [x] Match Sound Practice letter tiles to the reference while preserving sets, audio, progress and access locks.
- [x] Verify welcome, language switching, sound playback and existing regression tests (62 passed).

# Mobile-store foundation
- [x] Add manifest and matching Qaf public icons and head links.
- [x] Add Privacy and Profile access while preserving offline behavior and learning data.
- [x] Verify icons, navigation, metadata, phone layouts and existing tests; physical devices and published install/offline tests remain release checks.
- [ ] Confirm third-party audio retention before store submission (requires provider confirmation).

# Shaddah
- [x] Add all four exact word banks (32 words) with independent lessons, quizzes and reading tests.
- [x] Create 24 storybook subjects mapped to all 32 words and recordings for all 32 words and 46 distinct tiles; refine flagged word clips.
- [x] Verify exact curriculum, saved progress and every lesson/quiz on three phone sizes; recorded microphone samples advance in all four tests and wrong Tanween/gemination examples are rejected. AI listening remains variable and occasionally disagrees on generated samples; real-device pronunciation and listening verification remains necessary.

# Tanween Kasr
- [x] Add exact 20-word bank and isolated lessons, quiz and reading test.
- [x] Create 20 elegant line-art illustrations and teacher recordings for every word and sound tile.
- [x] Verify exact words, progress isolation and all recordings; all 20 lessons and 10 quiz questions fit three phone sizes. A recorded microphone sample advances, and the same audio fails a wrong final vowel. Real-device listening remains user verification.

# Tanween Damm
- [x] Add exact 18-word bank and isolated lessons, quiz and reading test.
- [x] Create storybook illustrations and teacher recordings with audible un endings.
- [x] Verify literal sounds, progress isolation, all 18 lessons and 10 quiz questions on three phone sizes; a recorded microphone sample advances and wrong-word audio fails. Real-device listening remains user verification.

# Tanween Fath
- [x] Add exact 30-word bank and isolated Tanween lessons, quiz and reading test.
- [x] Create editorial illustrations and teacher recordings with audible fathatan endings.
- [x] Verify progress isolation, assessment sounds, audio and one-screen layouts; microphone sample advances and wrong vowel recordings fail.

# Madd Yā
- [x] Add exact 25-word bank and isolated Learn, Quiz and Test integration.
- [x] Create modern storybook artwork and teacher recordings for every word and grouped sound.
- [x] Verify word bank, saved progress, audio, reading assessment and one-screen layouts; captured sample advances the test.

# Madd Waw
- [x] Add exact 26-word bank and isolated lesson, quiz and test integration.
- [x] Create premium flat artwork and teacher recordings for words and grouped sounds.
- [x] Support long uu and diphthongs in reading checks.
- [x] Verify unit isolation, audio and one-screen phone layouts; recorded sample passes through microphone capture and advances.

# Qaf premium refinement
- [x] Audit existing screens, functionality and assets.
- [x] Apply shared palette, typography, navigation and accessible controls.
- [x] Refine Home curriculum and saved-progress continuation.
- [x] Refine Learn, Quiz, Test and Profile without changing their engines.
- [x] Verify mobile layouts, navigation, saved progress, audio requests and microphone denial; real spoken assessment requires a supported device.
- [x] Document pre-existing functional limitations separately.

# Reference-led Home refinement
- [x] Audit existing functionality and apply the supplied reference to Home and shared navigation.
- [x] Preserve real continuation, all lesson data and unavailable curriculum states.
- [x] Check mobile layouts, saved progress and all five destinations; leave individual screen redesigns for Phase 2.

# Isolated unit screen refinement
- [x] Remove in-unit unit tabs; keep Home access and gate next-unit action on completion.
- [x] Refine lesson tiles, illustration size and Previous/Next controls.
- [x] Add highlighted quiz tiles, stacked answers, progress and answer-gated Continue.
- [x] Verify interactions, unit isolation and small-screen layouts.

# Single-screen learning activities
- [x] Fit Learn content, audio and Previous/Next into the available screen height.
- [x] Fit every quiz mode, feedback and Continue without scrolling.
- [x] Verify all units on short and tall screens, including completed lessons.- [x] Server-side pronunciation check limits (Lovable Cloud)
- [x] Daily reminder toggle restored with native local notifications
- [x] Native wrapping prep (Capacitor config, API base, CORS)
- [ ] Static SPA build for Capacitor + generate ios/android projects (needs Codemagic/CI)
- [ ] Apple/Google in-app subscriptions (blocked: developer accounts + store products)
- [ ] Turn on free 5-check quota once store billing exists

- [x] Free vs Premium gating (built and tested locally)
- [x] Yearly price set to $45.99 (monthly $5.99); paywall, Terms and Arabic copy updated, savings badge now "Save 36%". Store product prices in App Store Connect / Google Play still need to be set to $45.99.
- [ ] Sandbox purchase tests on iOS + Android (buy, restore, renew, cancel, expiry, offline) — blocked on Apple/Google developer accounts and store products
