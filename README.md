# Material Plugins Toolkit

Build contributor-owned Obsidian and Quartz plugins with consistent interfaces
and explicit, testable interoperability. Start with a new plugin, maintain an
upstream fork, or extend a separately installed plugin. You keep your repository,
releases and maintenance; joining the Material Plugins organization is not required.

**Status: unreleased development preview.** The local assistant, proposal starter
and initial native Obsidian UI foundation are implemented. Registry publication,
real-consumer/native UI proofs and the four-plugin migration remain pending.
Do not assume the proposed npm packages are available from the public registry.

## What you install

| Package | Use |
| --- | --- |
| `@obsidian-material-plugins/plugin-toolkit` | Development-only guided setup and contract proposal generation for either host |
| `@obsidian-material-plugins/obsidian-ui` | Native settings sections/rows, context, inline errors and pending actions, bundled into Obsidian plugin assets |

Quartz-only projects use the assistant without acquiring an Obsidian runtime
dependency. A Quartz counterpart implements its own reader and site renderer.
Neither package is an installed Obsidian plugin. Ordinary users install your
plugin through its normal host workflow and do not need npm or Workspace Sync
to display its settings.

The toolkit supplies presentation and development tooling. The separate
[plugin-contracts repository](https://github.com/obsidian-material-plugins/plugin-contracts)
owns versioned specifications, schemas, fixtures and reviewed provider metadata.
Your plugin owns feature behaviour, storage, inheritance resolution and writes.
Using the UI does not establish contract compatibility or permission to edit.

## Start from your existing project

1. **Original plugin:** create a project from the appropriate Obsidian or Quartz
   template and choose its identity.
2. **Maintained fork:** fork upstream into your account, preserve history and
   attribution, review its licence and writes, and decide plugin ID, updates and
   coexistence. Do not recreate the upstream project from a starter template.
3. **Separate extension:** create a new project, document the required upstream
   plugin and supported API/version, and handle its absence gracefully. The
   extension owns its own surfaces; it cannot promise to restyle upstream UI.

Discuss the smallest useful integration with the contracts maintainers early.
Check for existing functionality before creating a new counterpart. Preserve
upstream data keys and grammar; use an attributed adapter where necessary.

### Install the local preview

In a toolkit source checkout:

```sh
npm ci
npm test
npm run pack:check
```

The last command produces and checks both tarballs in `.artifacts/`. Copy the
chosen archive into your project's `vendor/` directory, then run there:

```sh
npm install --save-dev --save-exact ./vendor/obsidian-material-plugins-plugin-toolkit-0.1.0.tgz
npx --no-install material-plugins --help
```

For Obsidian presentation, install the corresponding `obsidian-ui` archive and
bundle its code and `styles.css` in your normal build. The
[UI package guide](packages/obsidian-ui/README.md) shows the native adapter.
No sibling-checkout imports or live symlinks are required. Public registry
installation and release provenance will be documented when publication exists.

### Run guided setup

Run in your plugin project:

```sh
npx --no-install material-plugins init
```

The terminal assistant asks for host, starting point and repository. You can
also provide them directly:

```sh
npx --no-install material-plugins init --host quartz --starting-point fork --repository https://github.com/example/quartz-navigation
```

This **previews** new files. Repeat with `--write` to create a development plan
in `.material-plugins/integration/`. `--project` selects an existing project;
`--out` selects a fresh relative output directory. Existing files, dependencies,
manifests and Git configuration are never overwritten. No installation hook
runs this assistant automatically.

Toolkit `AGENTS.md`, maintenance plans, agent prompts and CI configuration are
excluded from both installable packages. They are not copied into your project
or promoted into its agent instructions. Generated proposal/MR text is an
intentional artifact you can inspect and edit.

## Reuse a contract or propose one

Reuse an existing contract only when its semantics match. Plugin-local options
need no portable contract. A missing shared behaviour needs a small proposal,
not invented compatibility with an unrelated contract.

```sh
npx --no-install material-plugins contract
```

The guided assistant collects core details and previews a specification,
proposal metadata, valid/invalid fixture starter, catalog-entry snippet and
`merge-request.md`. Unanswered semantic sections remain marked TODO; generated
drafts are deliberately not treated as finished contracts.

For a complete repeatable proposal, create `proposal-answers.json`:

```json
{
  "contractId": "article-navigation",
  "contractVersion": 1,
  "title": "Article navigation",
  "summary": "Portable article relationships and navigation presentation.",
  "kind": "document",
  "hosts": ["obsidian", "quartz"],
  "startingPoint": "fork",
  "repositories": {
    "obsidian": "https://github.com/example/obsidian-article-navigation",
    "quartz": "https://github.com/example/quartz-article-navigation"
  },
  "semantics": "TODO: define note relationships separately from shared display preferences and specify configurable property mappings.",
  "ownership": "TODO: identify the writer and read-only consumers.",
  "defaults": "TODO: specify missing and empty values.",
  "invalidBehavior": "TODO: specify malformed values and actionable errors.",
  "inheritance": "TODO: declare global/local scopes and precedence, or explicitly state that inheritance does not apply.",
  "upstream": "TODO: record supported upstream grammar and revision, or state that there is no upstream dependency.",
  "coexistence": "TODO: define identity, migration and competing-writer behaviour.",
  "cases": [
    { "id": "valid-example", "valid": true, "input": { "TODO": "replace with actual data" } },
    { "id": "invalid-example", "valid": false, "input": { "TODO": "replace with actual invalid data" } }
  ]
}
```

This example is intentionally incomplete and is not a published Article
Navigator contract. Replace its TODOs and example repository URLs with your
actual design and implementations. Then:

```sh
npx --no-install material-plugins contract --answers proposal-answers.json
npx --no-install material-plugins contract --answers proposal-answers.json --write
npx --no-install material-plugins check .material-plugins/proposals/article-navigation-v1
```

The local check detects structural gaps and placeholders. It does not prove
semantics, security, host behaviour or provider eligibility.

### Submit the proposal

1. Fork `plugin-contracts` into your account.
2. Copy the generated `contracts/`, `fixtures/` and `proposals/` files into that
   fork. Merge `catalog-entry.json` into the existing `catalog.json`; do not
   replace the catalog. Add a real schema when useful.
3. Run the contracts repository's documented checks.
4. Use the generated `merge-request.md` as the submission body. The canonical
   repository accepts GitHub pull requests; a GitLab MR template is also supplied.
5. Keep incomplete work in draft. Ready malformed new-contract proposals are
   eligible for automatic closure with repair/reopen instructions once the
   contracts intake workflow is deployed. Semantic review remains mandatory.

Templates have one canonical source in `plugin-contracts/templates/contract/`.
The assistant carries a data-only snapshot with file hashes and provenance.
Ordinary use never downloads or executes a proposed contract or submitted code.

## Verify releases before an installable listing

A contract proposal can be reviewed while implementations are in development.
A supported provider listing needs separately reviewed releases/source for every
claimed host. Obsidian-only and Quartz-only integrations do not need a dummy
counterpart. Paired listings must verify both implementations; package versions
and release schedules remain independent.

- **Obsidian:** publish the actual implementation and complete its own Community
  Directory review. Upstream approval does not cover a new fork. Obsidian
  currently scans releases and verifies builds against source; link the relevant
  results. See [Obsidian review](https://docs.obsidian.md/community-directory/manage-entry).
- **Quartz:** publish a versioned source/release, run contract fixtures and real
  host builds, and record the exact reviewed commit and installation method.
  Quartz's documented Git installation is not an Obsidian approval result.
  See [Quartz plugin architecture](https://github.com/jackyzha0/quartz/blob/v5/docs/advanced/architecture.md).
- **Both:** run both sets of checks and exercise the same portable examples in
  both hosts. Keep note editing in the declared owner; Quartz rendering does
  not rewrite authored notes.

Submit provider metadata, source/release links and dated evidence to the
contracts registry through a separate or clearly separated PR. Contributors
keep maintenance and releases; there is no organization-ownership step.

Workspace Sync uses a reviewed catalog snapshot to show availability. It must
distinguish available, installed, enabled, configured and unknown. A catalog
entry neither installs a plugin nor grants settings-write or monitoring access.

## Show provenance without promising security

Show maintainer, external/organization attribution, host and reviewed version/date
separately. An external Quartz provider should say:

> Maintained outside Material Plugins. Review the repository and dependencies
> before installing. Compatibility review does not guarantee security.

Organization ownership is not a trust bypass. An unreviewed or unknown version
must be labelled accordingly for any owner. A newer release does not inherit
the reviewed status of an older artifact. The discovery UI opens host
installation guidance; it does not execute arbitrary catalog commands.

## From idea or fork to release

This standard Mermaid block renders in GitLab Markdown and GitHub. All paths
remain contributor-owned and maintained.

```mermaid
flowchart TD
    subgraph development ["Develop in your own repository"]
        route{"Starting point?"}
        original["Create from host template"]
        fork["Fork and preserve upstream"]
        extension["Create supported API extension"]
        setup["Run toolkit setup preview"]
        contract{"Suitable contract exists?"}
        reuse["Reuse specified contract version"]
        draft["Fill contract starter"]
        propose["Submit draft contract PR"]
        build["Implement selected host features"]
        test["Test fixtures and hosts"]
        route -->|"Original"| original --> setup
        route -->|"Fork"| fork --> setup
        route -->|"Extension"| extension --> setup
        setup --> contract
        contract -->|"Yes"| reuse --> build
        contract -->|"No"| draft --> propose --> build
        build --> test
    end
    subgraph release ["Contributor publishes and maintains"]
        hosts{"Claimed hosts?"}
        obsidian["Release and Obsidian review"]
        quartz["Release and Quartz verification"]
        pair["Complete both host checks"]
        evidence["Submit provider release evidence"]
        review{"Contract and providers accepted?"}
        fix["Address findings and resubmit"]
        catalog["Publish reviewed catalog snapshot"]
        status["Show owner and review status"]
        install(["Open host installation guidance"])
        test --> hosts
        hosts -->|"Obsidian only"| obsidian --> evidence
        hosts -->|"Quartz only"| quartz --> evidence
        hosts -->|"Both"| pair --> evidence
        evidence --> review
        review -->|"Changes needed"| fix --> evidence
        review -->|"Yes"| catalog --> status --> install
    end
```

## Work on this toolkit

Read [AGENTS.md](AGENTS.md), the [implementation plan](.github/IMPLEMENTATION_PLAN.md)
and [verification record](.github/VERIFICATION.md). Maintenance prompts live in
`.github/prompts/` and are not distributed to consumers. Run `npm ci`, `npm test`
and `npm run pack:check` before proposing changes. Native integration, registry
publication and consumer migrations must be evidenced separately.

Licence: [0BSD](LICENSE).
