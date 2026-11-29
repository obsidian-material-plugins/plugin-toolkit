# Toolkit implementation and acceptance

Updated 2026-11-01. This is the repository's implementation queue. Local source
work is authorized; remote publication, consumer migrations and native proofs
remain distinct from package tests. Contributors retain repository ownership
and maintenance; there is no organization-adoption requirement.

## Architecture

Two independently consumable packages, initially versioned 0.1.0:

- `@obsidian-material-plugins/plugin-toolkit`: dependency-free Node setup and
  contract-proposal assistant, usable in either host's existing repository.
- `@obsidian-material-plugins/obsidian-ui`: presentation-only native Obsidian
  helpers with explicit callbacks and separately included scoped CSS. No
  Quartz or consumer runtime must import the CLI.

Use explicit package allowlists and packed installation proofs. Package root
maintenance instructions never become consumer instructions. Templates have
one canonical source in `plugin-contracts`; ship an audited data-only snapshot
with provenance/hashes so ordinary use needs no sibling checkout or network.
The maintainer sync command takes an explicit source directory; that command
is not a consumer dependency. No automatic scaffolding on npm installation.

The assistant generates portable proposal files into a separate directory. It
does not replace a plugin, modify dependencies, edit its manifest, import a
catalog entry, submit a PR, or install a counterpart. Draft proposals need no
released implementation. An installable listing requires reviewed releases for
every claimed host; Obsidian review and Quartz compatibility evidence remain
separate from security guarantees. Catalog refreshes never execute plugin code.

## Queue

| ID | Work | Status / acceptance |
| --- | --- | --- |
| T01 | README and contributor-owned flow | Implemented: GitLab-compatible fenced Mermaid, all starting points and host gates; not published to a server |
| T02 | CLI preview, explicit writes and guided answers | Implemented/tested: host/starting-point matrix, draft checks, preview/no-overwrite/path/junction protection; native Windows terminal preview passes |
| T03 | Canonical contract/MR starter and intake | Implemented/tested locally in contracts; generated proposal passes canonical intake; remote workflow activation pending |
| T04 | Minimum shared Obsidian UI | Initial row/section/context/error/action API implemented with declarations and scoped CSS; callback/lifecycle tests and native API type check pass; actual host proof is T06 |
| T05 | Standalone package proof | Verified actual tarballs installed offline outside workspace; public imports/Quartz CLI/template generation; no maintenance-policy leakage or hooks |
| T06 | Two real consumer surfaces | Verified locally: Book declarative rows and Exerciser name-entry dialog bundle pinned UI 0.1.1-preview.2; offline archives, native search/focus/cleanup, light/dark/narrow and 0.1.0 coexistence pass |
| T07 | Four-plugin adoption and remaining journeys | Book implementation complete locally; other three settings homes/journeys and organization-wide property cue wording remain open |
| T08 | Contributor experience and release readiness | Packed external contributor trial passed for both hosts and all three starting points. Reviewed host releases and published provenance remain gated |

T01–T05 are the initial implementation slice. T06/T07 are the next integration
work, not implied by unit/pack checks. Organization-wide required checks,
template replacement and automated installation remain outside this slice.

The user's Book implementation command has completed the first T06 consumer,
**Book Settings**, stable ID `book-workspace`, under its adoption plan. The new
`enhanceSetting` adapter decorates existing renderer-owned native rows and returns
explicit cleanup; metadata updates preserve the native controls and search index.
The same archive powers Exerciser's name-entry dialog. UI 0.1.1-preview.2 uses an
exact implementation-scoped root; the CLI remains independently at 0.1.0. Native
proofs and exact archive provenance are recorded in `VERIFICATION.md`; this is
not publication or completion of the remaining three full plugin migrations.

## Intake boundaries

Automatic closure applies only to deterministic malformed new-contract
proposals, with a reason and repair/reopen instructions. Draft PRs are left for
iteration. Valid proposals still need semantic and provider review. Infrastructure
errors and failed builds alone are not reasons to close a contribution.
Run privileged closure code from the trusted default branch only. Fetch proposed
files as bounded data; do not check out/execute PR code, scripts or artifacts.
The GitHub repository receives GitHub Actions automation; GitLab gets a usable
MR template, not a claim of a deployed GitLab closing service.

## Verification ledger

The initial T01–T05 slice is implemented locally. See `VERIFICATION.md` for
checks, artifacts and environment-specific reruns. T06 is locally proven for
Book and the bounded Exerciser dialog. On 10 November, Workflow also consumes
the unchanged reviewed preview.2 archive with isolated build and bounded native
source/draft proof. T07’s Exerciser/QWS full homes and complete native matrix,
contributor trial and publication remain open. The small API has needed no new
version for these consumer adapters.


## 22 November 2026 — narrow native row correction

T07 now has bounded current four-consumer native reflow proof with independently
bundled UI0.1.1-preview.4. Intrinsic maximum block sizing prevents the horizontal
label flex basis becoming blank height in native stacked rows. No API/domain/CLI
change. All four consumer checks and isolated exact-asset proofs pass, alongside
toolkit11/packed/native-type checks. The broader native matrix, contributor trial
and independent publication remain open; this does not close T07/T08.

## Portable output paths

The initial hosted Ubuntu test exposed a platform difference when a proposed
output folder sits under a regular file. The CLI now walks down from the
project root and reports the same path error on Ubuntu and Windows. Existing
output and symbolic-link protection remain part of the test and package gates.
Packaged text uses LF in every checkout so the contract snapshots match their
recorded provenance hashes. The UI preview entry point retains the exact bytes
of the reviewed 0.1.1-preview.4 archive until the next UI version.
