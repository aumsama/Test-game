## Change identification

- **Change ID:** AUM2-CHG-### / Code-only (no specification change)
- **Change type:** Specification / Feature / Bug fix / Maintenance
- **Source branch:**
- **Target branch:** main
- **Authorization:** Link or describe the user-approved request.

## Purpose

What problem does this change solve? What should be true after it is merged?

## Scope

### Files and systems changed

- 

### Files and systems intentionally not changed

- 

### Per-file execution checkpoint

| File | State (NOT STARTED / EDITED / READ-BACK VERIFIED / INCLUDED IN PR / POST-MERGE VERIFIED) | Read-back SHA / evidence |
|---|---|---|
| | | |

Only mark a state when its evidence exists. Every changed file must be READ-BACK VERIFIED before PR creation. POST-MERGE VERIFIED is recorded only after fetching the merged file from live main.

## Specification traceability

For specification changes:

- **Before:**
- **After:**
- **Reason:**
- **Source of Truth:** file and section references
- **Change Log:** docs/AUM2_CHANGELOG.md updated in this Pull Request

For code-only changes, identify the approved specification requirements implemented and confirm that no specification rule was changed.

## Validation

- Tests / commands run:
- Results:
- Screenshots or evidence (if relevant):
- Known limitations:

## Unresolved items

- None / list each item and explain whether it blocks merge.

## Review checklist

- [ ] The work follows the approved scope and the required pre-execution plan.
- [ ] Relevant AUM2 specifications and source-of-truth precedence were checked.
- [ ] No unapproved gameplay, balance, architecture, or state-transition decisions were introduced.
- [ ] Every specification change has a unique Change ID and a matching Change Log entry.
- [ ] Before / After / Reason / Sources / Status / Validation are recorded.
- [ ] No obsolete wording remains active in the affected sections.
- [ ] Relevant tests or validation checks were run and results are reported.
- [ ] Only files within the approved scope are included.
- [ ] No credentials, secrets, or unrelated private data are included.
- [ ] The complete diff has been reviewed before merge.
- [ ] Every changed file was fetched after its write and is marked READ-BACK VERIFIED in the checkpoint table.
- [ ] The PR description states exact validation coverage and identifies any check not performed.

**Status note:** Changes on this branch are not part of the current approved specification until merged into main.


## Repository-wide information integrity (required for specification / data / documentation changes)

- [ ] Searched the repository for all occurrences and references of changed IDs, terms, values, units and formulas.
- [ ] Inspected and classified matches as CURRENT, HISTORICAL / SUPERSEDED, or UNRELATED.
- [ ] Updated all directly affected current files, tables, examples, status / GAP records and Handoff in this same PR.
- [ ] Verified source-of-truth precedence and cross-file agreement.
- [ ] Recalculated affected numeric examples, boundaries, units and rounding where applicable.
- [ ] Verified Change Log entries and status register against actual GitHub PR / merge state.
- [ ] Reviewed the complete diff; no affected file is missing and no unrelated file is included.
- [ ] After merge, fetched main again and rechecked changed files and critical consistency checks. Only then mark each file POST-MERGE VERIFIED.

## Current-specification editorial integrity (required for specification / data / documentation changes)

- [ ] Active specification states only the current approved rule; replaced rules and obsolete alternatives are removed from active sections.
- [ ] No legacy/historical warning is being used to retain an obsolete executable model in active specification.
- [ ] Historical evidence remains only in the Change Log or required audit/acceptance record.
- [ ] Current formulas, examples, schemas, tables, links, readiness records and Handoff agree with the active rule.
- [ ] Unresolved decisions are stated without inventing a replacement.

## Merge authorization

- Documentation-only alignment to already-approved decisions may be merged by the agent only when the owner has explicitly authorized documentation auto-merge and every applicable validation item above passes.
- Any new or unresolved gameplay, Balance, Product, Recipe, formula, architecture or other material decision requires owner approval before implementation.
- If a required check fails or a material conflict remains, do not merge; report the exact blocker.
