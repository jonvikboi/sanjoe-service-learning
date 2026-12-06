# SadanLearn AI and Learning modules

These changes live on the AI and Learning feature branch. They do not change the shared login flow, database schema, navigation, or admin editing.

## What to demo locally

1. Start the existing developer server with `npm run dev`. Sign in using the team's Student demo flow; use fictional data only.
2. **Math Solver** (/student/math): try `5 - 2x = 1`, `3(x+2)=15`, `3x=1`, `15% of 240`, and unsupported input such as `x^2=4`. Supported topics show deterministic working; unsupported topics give an error instead of guessing.
3. **Language Lab** (/student/languages): switch among English, Hindi and Kannada, complete a practice question, and look up a phrase from the included set. Unlisted phrases are reported as unavailable.
4. **Study Planner** (/student/planner): enter subjects, exam dates, priorities and daily capacity. Generate a plan, check off an item, and use the browser Print / Save as PDF command. The checklist is session-only; it is not account storage.
5. **Learning Hub** (/student/learning): browse or filter the starter activities and check your answers. **Career Corner** (/student/opportunities): browse the curated guide and use the official source links to verify current opportunities. This is not a live deadline feed.

## AI and student data

Math answers and worked steps are calculated locally. The Language Lab uses a curated phrase and grammar pack. No provider keys are required for either flow.

For the built-in equation `3(x + 2) = 15`, **Explain it another way** optionally sends the fixed sample, fixed demo grade and calculated answer to Groq or NVIDIA. It never sends student answers, free-form problems, profiles, or session details. The extra steps are labelled as AI-generated; the server checks that the returned final answer matches the locally calculated one, not that every generated step is correct. Missing credentials, network errors, or unusable replies leave the local answer and steps intact.

Keep keys in git-ignored `.env.local` as `GROQ_API_KEY` and `NVIDIA_API_KEY`. Set `AI_PROVIDER=groq` or `AI_PROVIDER=nvidia` and restart the dev server. Use `AI_PROVIDER=mock` to try the offline fallback. Never prefix secrets with NEXT_PUBLIC_ or commit .env files. Do not enable external workflows involving real student data without school approval.

The math endpoint requires a valid student session, validates its body, and has a per-process request limit. Production session configuration and demo-account isolation belong to the shared auth team and must be reviewed before a real student launch.

## Checks

```powershell
node scripts/test-learning.cjs
npx tsc --noEmit --incremental false
npm run lint
npm run build
```

The default learning harness uses a test session and a stubbed provider; no API calls are made. With both keys locally configured, `node --env-file=.env.local scripts/test-learning.cjs --live` additionally calls both providers using only the fixed exercise. Neither harness relies on MongoDB or proves the browser login flow. A Next production build uses the project-wide environment and may need its font download.

## Team integration

- Coordinate with the backend owner on the approved `studyPlans` and `studyTasks` account-scoped contract before adding persistence.
- The Learning Hub and Career Corner use a typed catalog provider and starter content. Swap it for the agreed `educationalContent` and `careerOpportunities` read service when available. Keep authoring and moderation in the admin team's scope.
- Have a teacher verify the starter language lessons and learning content before showing it to students. The phrase lookup is not a general translation system.
- Verify the student role and repeat the demo with the team’s actual integration branch before the first push or deployment.
