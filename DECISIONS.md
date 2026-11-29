# Decisions

- 2026-11-01: Product name is Sovrad by Renvarel; intended repository is
  Renvarel-Solutions/sovrad. Application source and synthetic examples are public;
  user projects and runtime records remain private.
- Keep the supplied React Flow/Fastify/SQLite stack. Fix and test the starter
  rather than replacing its architecture.
- AI is backend-only, optional, consent-gated and limited to drafting.
  Specification approval and implementation permission remain separate.
- Runner execution and external project import remain disabled until their
  implementation plans, tests and permissions have been separately approved.
- Public creation/push, merges and deployment are outward-facing approval gates.

## 2026-11-28 — Planning and visibility come first

- A person who does not read code is the primary user. Sovrad should explain what
  each part does, how parts work together, which rules apply today, what the
  coding agent is doing, and what the tests have actually shown.
- The owner reviews the workflow, screen design, rules and expected results
  before implementation starts. Keep the approved version and its history.
  Changes to the agreed behavior or design return to the owner for review.
- For the first pilot, coding happens in a separate Codex session. Sovrad owns
  the plan, decisions and evidence. The local runner investigation can resume
  separately if running an agent inside Sovrad becomes a product requirement.
- Graphify can supply code relationships and Obsidian can display them during
  the transition. Store the meaning of each step, links to supporting code,
  design revisions and test results in Sovrad's own project records so replacing
  either tool later preserves the owner's history.
- Include security in planning, implementation and release review. Record the
  scope of each check, its result and unresolved risk. Plan for independent
  penetration testing where appropriate. OpenAI and other paid providers are
  later options, with explicit consent and visible cost before use.
- Use the calculator to rehearse review in the existing preview. The proposed
  first end-to-end pilot is the single-screen weather project in the
  [work plan](PLAN.md#first-pilot). Its brief and screen design need owner review.
