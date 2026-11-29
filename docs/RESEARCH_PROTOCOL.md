# Research protocol and review rules

## Non-negotiable evidence rules
- Every **adopted** numerical input must be grounded in identifiable historical observation or Tolkien lore. Record author, title, year, URL/edition, page/table (if accessible), relevant quoted data and source context.
- Label every quantity: **observed**, **computed**, **historical analogue transferred to Middle-earth**, **conditional sensitivity**, or **unknown**.
- Do not fabricate bibliography, quote a paywalled page without access, guess unread numbers or treat a web summary as its primary source.
- A source about 1992 mechanized Mongolian grain farming does not prove irrigation in S.A. 3429 Khand. A medieval institution observed in one polity does not prove universal recruitment in another.
- Do not introduce arbitrary ethnicity/species multipliers, land-use percentages, access-to-surplus percentages, transport utilization, annual attrition or troop attendance coefficients.
- Do not seek to make the battle "balanced" by adjusting demographic assumptions.
- Maintain all three territorial presets and preserve independent territories as a separate alignment.

## Version and approval
- Keep `research/reference/` and imported original checkpoint files immutable. Create separate `research/proposals/` for calculations and `research/runs/` for session notes.
- Label candidates clearly; no automatic promotion to approved numerical values. Propose all substantive changes in a PR for review.
- If the historical evidence supports a range of arrangements, show separate sourced cases; do not average unless a source supports the weighting.
- Preserve former estimates and objections, including rejected and superseded interpretations.
- If data conflict, state which reconciliation tests failed; do not quietly force agreement.
- No citations to historical claims without a checkable source URL, bibliographic identifier, or exact Tolkien title and section.

## Hourly iteration discipline
- One bounded testable objection per run, and optionally a second if the first resolves rapidly.
- Use an internal working budget of **45–50 minutes**, leaving time for validation, persisting work, and a useful summary.
- Before writing, check any existing active run marker and GitHub issue/PR for duplicates. If overlap is detected, avoid conflicting writes; work on a separate independent question or skip safely.
- Do not promise an enforceable runtime limit for an AI provider's scheduled tasks (any provider): only a platform-enforced GitHub Actions timeout could guarantee termination. Conserve the time budget, stop and publish partial source-verified results if necessary.
- Never change primary baseline on a speculative hourly run. Use immutable per-run notes and independent branches; pull requests remain reviewable.
- End every run with: issue ID; new sources actually inspected; results and calculations; files/PR/issue actually changed; what remains unresolved; next precise step.
- Include a succinct source-level explanation even if numerical totals do not change.

## Priority and impact
Select by impact on final army comparison × strength of potential evidence × tractability, not by proximity to an arbitrary desired outcome. Initial queue: (1) Umma 6.35% institutional-land transfer in four Evil subregions, (2) Khand/Rhûn population–cereal inconsistency, (3) Orc and non-Orc composition of Mordor, (4) self-equipped pastoral recruitment, (5) accessible surplus/transport, (6) second-age alliance geography and route specifics.

## Test invariants
1. Frozen first-order (Step3Q) CSVs never rewritten.
2. Source-derived accepted A2 Italian population denominator revision isolated and traceable.
3. Population and field-army comparator distinguish actual deployed armies; never conflate.
4. Good, Evil, Independent totals are reported separately, with Minimal/Central/Maximal.
5. Units, positive/zero/missing status, and aggregation checked.
6. All revisions have source-licensed relevance and an explicit objection register entry.
