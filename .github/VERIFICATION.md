# Verification record

## 2026-11-01: initial implementation

Implemented contributor-owned onboarding, an additive guided Node assistant,
canonical contract/MR template snapshots, local draft checks and a small native
Obsidian UI package. Packages are versioned 0.1.0 local previews. No package is
published and no existing consumer plugin was migrated/installed by this work.

## Checks

- `npm ci --ignore-scripts --no-audit --no-fund`: toolkit passes with a
  dependency-free root. Removed unnecessary npm workspace links after Windows
  denied their creation; package checking uses real archives, not links.
- `npm test`: 9 tests pass. Coverage includes all host/starting-point plans,
  preview/no overwrite, escaping paths, incomplete/complete proposals, callback
  serialization, inline errors, preservation of controls and cleanup. Restricted
  filesystem runs cannot create junctions; rerunning with normal Windows access
  passed all 9 including the junction refusal assertion.
- `npm run pack:check`: actual CLI/UI archives, respectively 11 and 6 allowlisted
  files, install offline into a fresh OS-temp consumer outside the workspace.
  Quartz initialization, template generation and both public ESM imports pass.
  Maintenance AGENTS/prompts/workflows/scripts/tests and install hooks are absent.
  Template hashes match the bundled provenance record.
- `node scripts/check-contract-intake.mjs CONTRACTS_CHECKOUT`: generated complete
  external Quartz extension proposal passes canonical trusted intake; deleting
  required metadata is rejected. No HTTP call/comment/closure occurs in this check.
- `node scripts/check-native-types.mjs OBSIDIAN_DECLARATIONS TYPESCRIPT_COMPILER`:
  the consumer example type-checks against Obsidian API declarations 1.13.1 and
  its native Setting controls. This is a type proof, not a native runtime check.
- Guided `init` was exercised in a real Windows terminal with a Quartz/fork
  preview and exited 0 without writing. Restricted terminal cleanup reported
  `setRawMode EPERM`; normal terminal access passed. Preview output completes
  before terminal teardown, and stdin handles are released.
- Contracts repository: clean dependency installation, 146 passing tests and
  package check pass (54 data/documentation files). Five new intake tests cover
  complete/malformed proposals, ordinary maintenance, drafts/stale heads,
  explanatory comment then closure, and infrastructure errors without closure.
  The first restricted dependency download failed; normal network access
  restored the same locked validation dependencies and required checks passed.
- Git diff whitespace checks pass. Public toolkit files were checked for
  personal paths; none were found. The README contains standard fenced Mermaid
  source supported by GitLab, not a server-render screenshot or published page.

## Distribution boundaries

Final local archive fingerprints (SHA-256; these are not published releases):

| Artifact | SHA-256 |
| --- | --- |
| `obsidian-material-plugins-plugin-toolkit-0.1.0.tgz` | `8C8231569CB1E860580E7C9106997D38A02564236C698A25258AA35C6AE4B969` |
| `obsidian-material-plugins-obsidian-ui-0.1.0.tgz` | `F54ED67EB2B8E8FA11027CEF53F19D4DFADDFB969C6505CC44DAD23D99F8C269` |

`AGENTS.md`, `.github/` and maintenance scripts belong only to this source repo.
The assistant ships deliberate data-only proposal templates with hashes. Their
canonical source is the contracts repository, currently labelled
`unreleased-local-snapshot`; no published revision is fabricated. Before registry
publication, freeze/review the source, record a real source pin and choose the
appropriate new package versions. Independent consumer releases remain required.

The contracts auto-close workflow runs trusted default-branch maintenance code
after ordinary CI, reads proposed files through GitHub as data, and never checks
out/executes PR code or consumes artifacts. Only ready malformed new-contract
proposals are closed. Drafts, stale revisions, unrelated changes and infrastructure
errors remain open. This is tested locally with mocked APIs; remote activation,
permissions and first-time contributor CI approvals have not been exercised.
The GitLab MR template is provided; no GitLab closure service is deployed.

## Remaining work

T06: integrate a real Book settings section and Exerciser dialog from the packed
UI, with actual keyboard/focus/light/dark/narrow checks and two-version style
coexistence. T07: migrate all four settings/journeys and actual property cue copy.
T08: external contributor trial, verified releases, catalog/UI provenance and
publication. The toolkit does not itself add provider cards to Workspace Sync.
No remote push, release, public message or live closure was performed.

## 2026-11-01: first two real consumer proofs

The user authorized Book Settings implementation from its adoption plan.
UI **0.1.1-preview.2** now supplies an existing-native-Setting adapter, owned
metadata/error/action cleanup and pending-state protection. Its exact CSS root
is `material-plugins-ui-0-1-1-preview-2`; the CLI remains at 0.1.0.

- Toolkit `npm ci`, **11 tests**, `npm run pack:check` and the native API example
  type check pass. Actual archives install offline outside the workspace and
  exclude maintenance files/hooks. The restricted junction test remains an
  environment limitation; its unchanged assertion had previously passed with
  normal Windows access.
- UI archive SHA-256:
  `2E9379A65999C182F0AB1CF452517023774F675D63ED0098737F85C6339565D7`.
  Book and Exerciser both vendor this exact six-file/0BSD archive with provenance.
  It is an unreleased local snapshot, with file hashes rather than an invented
  source commit or registry availability.
- Book Settings bundles the adapter in its declarative native settings; status
  changes preserve renderer identity, controls, drafts, focus and search indexing.
  Its isolated locked install runs full checks/build outside the workspace and
  reproduces all three release assets byte for byte. **102 Book tests pass.**
- Exerciser's bounded native name-entry dialog consumes the same package, routes
  Enter/click through one pending action, retains rejected drafts and cleans up
  on close/unload. Its build/lint and **65 tests pass**. Other journeys are not
  claimed migrated by this proof.
- Actual Obsidian **1.14.5**: Book native search, cleanup/help IDs, focus/selection,
  appearance validation/picker return, rejected/pending/stale callbacks, filename
  no-op/rollback states and keyboard navigation pass. UI **0.1.0 and preview.2**
  coexist in light/dark and narrow content; fixture stylesheet removal preserves
  the other implementation's computed styling.
- A real compatible no-write contender suspends the installed Book owner through
  the coordinator API. Real filename Apply rejects, the native action disables,
  and explicit recovery restores Book. Fresh standalone startup passes with the
  coordinator disabled and physically absent; its original four files are
  restored unchanged. The temporary fixture is removed.

T06/U03-B is locally verified. T07 still includes the other three full settings
and detailed-journey migrations plus organization-wide UX-COPY01 property cues.
T08 publication, contributor trial, reviewed host releases and exact public
provider/source evidence remain open. Book's local release checks do not publish
or activate remote CI. No push, release, public message or downstream sync was
performed. See Book's adoption verification for its asset hashes and public gates.

## Current consumer proof — 10 November 2026

The UI preview.2 source and archive are unchanged. Fresh pack:check installs the
actual six-file UI and eleven-file CLI archives offline outside the workspace;
Quartz CLI writes and both public module imports pass. Inherited Note Workflow
now vendors the exact reviewed archive and bundles its settings home; 103 tests
and an isolated locked full check/build reproduce all three assets. Bounded
Obsidian1.15 native source/draft/context proof is recorded in the workspace
migration ledger. Book’s current-only polish passes 96 tests and the same
isolated asset proof; native editor checks are underway. T07 remains open for
Exerciser and QWS full homes/journeys and the complete native matrix. No package
API/version or publication changed.


## 22 November 2026 — intrinsic row sizing in four bundled consumers

UI0.1.1-preview.4 fixes excessive blank height when native settings stack labels
above controls. It preserves horizontal wrapping and caps the label block size
at its intrinsic content height, without mirroring a host-version breakpoint.
An intermediate preview.3 based on the older installer’s340px query still failed
the native comparison; updated Obsidian1.15.1 uses400px. The intermediate archive
and failure remain historical evidence, not final acceptance.

The reviewed six-file/0BSD archive SHA-256 is
7302a4de73e2de2487e823f6e0e3c8b3f2f7a8232961de6cce4258c23233628a.
Source is an unreleased local snapshot, with per-file provenance rather than an
invented commit. API remains unchanged; CLI stays0.1.0. npm ci, all11 tests, native
Setting API type check and actual CLI/UI tarball offline installation/allowlists
pass. No maintenance files or hooks are distributed. All four consumers pin and
independently bundle the exact archive: Book108, Workflow108, Exerciser135 and
QWS270 complete checks/builds and separate offline full builds reproduce assets.
Initial environment/cache failures are retained separately; complete final runs
have no skipped tests and do not change other locked dependency versions.

Actual Obsidian1.15.1/100%: four homes reflow in650×700 Settings with a450px main
pane; controls no longer have artificial vertical gaps. Three Exerciser settings
dialogs restore caller focus after Escape and reopen with direct Enter; creation
footer scrolling/Cancel and filtered Insert footer pass without file commits.
Both staged installations use stopped-app receipts/exact prior asset guards.
Original scoped settings/notes and app-window bytes remain exact; manifests and
plugin versions unchanged. Default900×700 restored, Settings closed. These are
bounded reflow/return results; full theme/increased-text/contrast/coexistence/
detached/lifecycle and contributor/release acceptance remain open. No publication,
remote action, synthetic installed plugin or extra runtime dependency.
## 28 November 2026 — packed external contributor trial

The 11 Toolkit tests and offline package check passed. The CLI and UI package
contained 11 and 6 allowlisted files respectively. Both public module imports
worked from an isolated installation.

The installed CLI ran outside the workspace for Obsidian and Quartz original,
fork and extension fixtures. Preview wrote nothing. Explicit writes created
only the generated bundle, preserving each fixture's manifest and licence.
Repeating the write, requesting an escaping output path and targeting a
junction were refused. No authoring runtime was installed in the fixture.

A generated Quartz extension proposal passed local canonical intake.
All five mocked intake checks passed, including draft and infrastructure
failures staying open. Published artifacts and host reviews remain separate.

## 29 November 2026 — output validation on a file parent

The initial hosted Ubuntu run returned `ENOTDIR` before the CLI could report
that an output path overlapped an existing file. Checking path components
from the project root gives that error on both systems while preserving the
existing output and link guards. Local Windows verified `npm ci`, all 11
tests including the junction assertion, and standalone offline installs from
both newly packed archives. The CLI allowlist contains 11 files and the UI
allowlist contains six.

The correction's Ubuntu job passed. Its Windows pack check found that Git's
checkout line endings changed the hashed template README. The contract
snapshot directory now explicitly checks out its text as LF. The package
check still compares the exact bytes with the original provenance hashes.

The UI preview archive already used by consumers has one CRLF in its entry
point. Git had normalized that byte on the initial commit. Keep the reviewed
file exact for 0.1.1-preview.4 and pin the other packaged text to LF across
checkouts so future packs agree with the reviewed source bytes.
