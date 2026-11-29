# Plugin Toolkit maintenance

This repository owns development tooling and the shared native Obsidian
presentation package. Read `.github/IMPLEMENTATION_PLAN.md` and the relevant
`.github/prompts/` workflow before editing. Update the plan and verification
record with completed work and remaining gates.

## Boundaries

- Contributors own and maintain their plugin repositories. Organization
  membership is neither required for compatibility nor evidence of security.
- Support Obsidian and Quartz projects: original plugins, maintained forks,
  and extensions requiring an upstream plugin. Preserve upstream history,
  licences, data keys, identity and write ownership. An extension needs a
  supported, versioned integration; do not patch upstream private storage/DOM.
- `plugin-contracts` owns specifications, fixtures and proposal templates.
  This repository owns tooling and presentation, not contract semantics.
- The Obsidian UI package is bundled independently into each consumer. It
  does not read vaults, resolve inheritance, discover providers or grant writes.
  Quartz projects do not acquire an Obsidian runtime dependency.
- No install/postinstall scripts, network calls, subprocesses or automatic
  dependency/configuration changes in the consumer CLI. Preview generated
  files; write only on explicit request, refuse overwrites and escaping paths.
- Ship only explicitly allowlisted package files. Do not distribute this
  `AGENTS.md`, `.github/`, `.gitlab/`, maintenance prompts, tests or local plans.
  Generated merge-request text is a deliberate user artifact, not agent policy.
- Agent-facing text must be portable and public: no personal paths, vault
  contents, credentials, machine identifiers or workspace-only instructions.
- Review a contract separately from an implementation and a catalog listing.
  Record exact reviewed releases/commits for every claimed host; never infer
  compatibility/security from ownership, versions or successful scaffolding.
- UI copy uses explicit Material Plugins association. Keep owner, source,
  watch coverage, provenance and review status separate. Scope/version CSS;
  use native controls and theme variables. Preserve keyboard focus and cleanup.
- Keep row sizing valid when the host stacks labels above controls in a narrow
  content container. Horizontal wrapping preferences must not reserve blank height;
  avoid mirroring a particular host version's responsive breakpoint.

## Verification and publication

Run `npm ci`, `npm test`, and `npm run pack:check`. The package check must prove
standalone installation from actual tarballs, both host entry points, CLI
behaviour and the exclusion of maintenance instructions. Update verification
evidence after changes. Native Obsidian proofs and adoption by existing plugins
must remain open until actually exercised.

Inspect Git status/remotes before changes; preserve unrelated work. Do not
push, publish, release, create remotes, transfer repositories or send public
messages unless the current request authorizes that action. Do not spawn
agents unless explicitly requested.
