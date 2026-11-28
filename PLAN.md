# Sovrad work plan

## Current milestone — Guide one project from idea to test results

A person should be able to open Sovrad and answer five questions in their own
words. What are we building? How should it behave? What did I approve? What is
Codex working on? What has been tested on the version I am looking at?

The current preview already displays workflow maps, step rules, notes, decision
history and recorded evidence. Its calculator example lets the owner review and
change a specification. The project guide and interactive design review now use private, revisioned
workflow records. Guided setup, mapping real source and receiving automatic
progress reports from an external Codex session remain milestone work.
See the [product decisions](DECISIONS.md) and [current capabilities](docs/PROJECT-STATE.md).

### The owner's path through a project

| Step | What the owner sees or does |
| --- | --- |
| 1. Describe the idea | Say who the app is for, the one job it should help them do, and how they will know it worked. Sovrad turns this into a short brief for review. |
| 2. Walk through the workflow | Follow the user's steps from start to finish. Open a step to see what starts it, what information it needs, which rule decides what happens next, and how it can fail. Record open questions. |
| 3. Try the design | Click through a simple HTML/CSS screen preview inside Sovrad using sample data. Try the normal, waiting, empty and error screens. Comment on a specific screen and review the revision. |
| 4. Agree on the build | Review the exact brief, design, rules and examples of success and failure. Record the owner's approval of that version. A separate instruction authorizes Codex to start the agreed work. |
| 5. Follow the work | Give the approved brief to the separate Codex session. Show which step it is working on, the last reported update, changes and blockers in everyday language. A manual handoff and progress report are sufficient for the first pilot. |
| 6. Review the results | Link each check to the relevant rule, code version and observed result. Show passed, failed, untested and out-of-date results. Review open risks and decide whether to release or request changes. |

### First pilot

**Draft for owner review.** Someone enters a city, chooses the right place if
several cities share its name, and sees its current weather and observation time.
The proposed screen has a city search, a weather result and a retry action. Use
fictional weather in the design preview. Connect a real weather service during
the separately authorized build. The service, units and final screen are open
design decisions.

| Example to try | Expected behavior to review |
| --- | --- |
| A city is found | Show the chosen place, temperature, units and the time the conditions were observed. |
| The name matches two places | Show enough location detail for the person to select the one they meant. |
| No city matches | Explain that no match was found and let the person edit the search. |
| A weather request is slow or fails | Show that the app is waiting, then allow retry if it fails. Any older reading still on screen must be marked with its observation time and described as old. |

Start the design review with the city-search journey above. Record the owner's
changes beside the affected step. During the build, use repeatable sample
responses for the error cases and verify at least one actual weather lookup.
The report should distinguish these two kinds of evidence.

### Visibility and security

- Give each module an everyday name and purpose. Link it to the steps it
  supports, the rules in the current code, its latest change and its tests.
  Label planned behavior and behavior confirmed in code or by a test.
- Start with a hand-curated map or a reviewed Graphify export for the chosen
  pilot. Keep private project material local. Reading a project or its export
  requires the separate import review described below.
- Show a security checklist for Sovrad itself and one for the pilot app. For the
  pilot, examples include handling unexpected city input, service timeouts and
  protecting any provider key. For Sovrad, include the privacy of project files,
  what a design preview can access and who may approve a change.
- Record which checks ran, when, against which version, and what remains open.
  Track findings through a fix and a retest. Record the scope and results of any
  later authorized penetration test. A passing check applies to what it covered.

**Pilot completion.** An owner can go from the brief to a reviewed design, follow
one approved change through Codex, and find its test result inside Sovrad. They
can point out one rule, explain a failure case, and identify any remaining gaps
without opening a source file. During the walkthrough, also show what happens to
a previous result after the relevant code changes.

Planning references include the [GOV.UK guide to prototyping](https://www.gov.uk/service-manual/agile-delivery/how-the-alpha-phase-works),
[NIST secure development guidance](https://csrc.nist.gov/pubs/sp/800/218/final)
and the [OWASP verification standard](https://asvs.owasp.org/).

## Completed locally

- Inspect the starter and handoff; reproduce the original baseline.
- Move to the owner's Renvarel Products/Sovrad directory with content verification.
- Install dependencies, lock versions and verify a clean installation.
- Fix and test UI import, private storage, revision snapshots and AI controls.
- Verify 22 unit/integration/scanner tests, 3 browser tests and typechecks/build.
- Prove six guard tests fail under deliberate regressions, restore source bytes.
- Prepare public-source security/contribution files and Windows/Linux CI.

## Outward-facing approval gate

The proposed repository is Renvarel-Solutions/sovrad, public, Apache-2.0.
Only reviewed application source, synthetic fixtures, tests and documentation may
be published. No real project source/data, local records, logs or secrets belong
in its history. Repository creation, first push and protections received owner
approval. The npm advisory audit completed with zero known vulnerabilities.

## Later separately gated work

See docs/RUNNER-PLAN.md before implementing any coding runner. Bind execution to
an approved snapshot, exact repository commit and an isolated worktree with
enforced approvals. Commit/merge/deployment are independent permissions.

External project import begins with a private, isolated read-only pilot after
an approved import design. Other projects and live environments stay untouched.
