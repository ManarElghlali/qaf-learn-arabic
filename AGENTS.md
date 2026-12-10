<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Word artwork is keyed by stable word ID in the illustration registry and rendered via WordIllustration, so Learn and Quiz match.
- Home progress and Learn continuation come from the shared learning-summary module over saved completion IDs.
- Shared styles and the Button component carry surfaces, sizes, safe areas and colors so screens stay coherent.
- Onboarding artwork is imported from its asset directory; shared glass surfaces and button treatment live in global styles so visual refinements never change activity engines.
- Home destinations use a shared disclosure component; only implemented lessons link to activities.
- Every lesson has a stable word bank (own browser-safe module, non-overlapping IDs) and its own progress key in the lessons registry, selected by the lesson search param; in-unit navigation keeps that param.
- unitState gates units (learn → quiz pass → test pass) with results in progress.units, so units stay independent.
- Reading checks use the shared reading-sounds parser and are judged syllable by syllable in /api/public/check-reading.
- Quiz controls live in a shared presentation module with answer-gated advancement; Learn/Quiz use the opt-in one-screen AppShell layout.
- Home and the free-quiz selector also use the opt-in one-screen AppShell layout, keeping navigation in normal flow while shared CSS controls content spacing.
- Quiz attempts use the browser-safe quiz-session sampler for fixed unique targets, so wrong answers cannot reinsert a target; unit coverage is independent of the pass threshold.
- Free quiz completion is versioned and migrated by matching old formats, so changed quiz numbers cannot incorrectly unlock a different format.
- Sound Practice and onboarding each keep their own module and storage key, so they never alter learning progress.
- public/manifest.webmanifest is the only manifest; Vite manifest generation stays disabled.
- Teacher audio is re-recorded/audited only via scripts/audio-audit (two AI listeners; results.json tracks status).
- Paid AI checks go through service-role DB functions only: begin_check before the call (kill switch, USD budget, one active check per device, quotas, idempotency on the recording hash) and finish_check_tokens after it (cost from token usage; non-ok outcomes refund learner quota). Limits and prices live in check_limits so they change without app updates.
- Owner monitoring (receipt diagnostics, spend report) requires the QAF_ADMIN_TOKEN bearer via src/lib/admin-auth.server.ts; endpoints stay closed when it is unset.
- Reminders are scheduled only through src/lib/reminders.ts (local notifications, permission after explanation).
- Native: `bun run build:native` runs a CAPACITOR=1 vite build and syncs .output/public to Capacitor; shells call the checker via VITE_API_BASE with CORS for capacitor/https localhost.
- Native packaging explicitly uses Vite production mode so the preview-only Premium unlock cannot enter store builds.
- Codemagic iOS publishing uses a named App Store Connect integration for signing/upload and submits only to TestFlight, keeping credentials outside source and production release manual.
- Free vs Premium is decided only in src/lib/access.ts and re-checked server-side in check-reading.
- Premium unlocks come only from a server-signed Ed25519 pass (QAF_PASS_PRIVATE_KEY) bound to the device hash; entitlements are written only by verify-receipt after store verification (iOS signed JWS chained to Apple Root G3, never bare transaction IDs; one phone per subscription).
- The offline service worker is registered only for Premium via the guarded offline module (never dev/preview); free learners get caches cleared and OfflineGate.
- check_limits.billing_live (or VITE_STORE_TESTING=1) gates Subscribe; otherwise the paywall shows "coming soon".
- Codemagic native testing builds set VITE_STORE_TESTING=1 for store controls without enabling public web billing; receipt verification remains required for every unlock.
- Reading recordings are decoded and signal-checked before upload; shared reading-result validation rejects empty transcripts/tiles on both client and server to prevent silent attempts advancing.
- Paywalls use a portalled accessible dialog so lesson transforms and glass surfaces cannot clip the subscription controls; Premium locks fill the one-screen shell above navigation.

- Interface translations and language persistence live only in src/lib/i18n.tsx through LanguageProvider/useLanguage; never translate stable curriculum IDs, Arabic teaching text, or audio lookup arguments. This keeps language changes independent of learning and billing state.
- Onboarding persists a version alongside its existing key and migrates old numeric steps when steps are inserted or reordered; quiz completion/skip leads to recommendation without altering learning progress.
- Sound Practice uses a paged three-column letter grid within the existing set route; all 28 letters, progress, audio and sequential completion remain in the existing sound-practice module.
- Awaited native-plugin and store/server calls that keep a control disabled go through src/lib/timeout.ts withTimeout (or an abort timer), so buttons always unlock even when a plugin or network never answers.
- Reminder events (scheduled/delivered/errors) are recorded only via src/lib/reminder-log.ts; Profile shows no diagnostics panel (owner removed it as unprofessional).
- The reminder permission answer comes from askPermission in src/lib/reminders.ts (prompt reply raced with polling the phone's setting), so the switch never depends on the prompt's reply arriving.
- Codemagic runs scripts/native/verify-plugins.mjs after cap sync, so a phone build fails instead of shipping without the reminder or purchase plugin linked.
- Premium is auto-unlocked in refreshAccess only when the build is the dev server or a development-mode build (compile-time import.meta.env.DEV / MODE === "development", non-test), which is what the Lovable preview runs; production-mode builds (published site, native) compile the branch out. Never add another unlock path or a runtime condition.
- Owner-flagged unit clips are re-recorded with a delivery brief via scripts/audio-audit/regen_targeted.py (accepted takes go to /tmp for inspection, then are installed as bundled mp3 plus refreshed pointer), so both the offline copy and the CDN fallback stay in sync.
- Shaddah+tanween sound tiles that the AI voice cannot say in isolation are cut from the accepted whole-word take (scripts/audio-audit/cut_from_word.py) rather than generated alone, so the tile matches how the word says it.
- Quiz feedback uses playQuizFeedback in the shared audio channel with quiet bundled chimes, so answers never overlap teaching audio or require a network call; render originals via scripts/audio-feedback/render.py.
