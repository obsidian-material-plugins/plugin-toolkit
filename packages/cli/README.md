# Material Plugins development assistant

Unreleased local preview. Run `material-plugins --help` after installing a
packed artifact. This package supports Obsidian and Quartz repositories without
installing a runtime plugin or changing a repository on npm installation.

```sh
material-plugins init --host quartz --starting-point fork --repository https://github.com/example/quartz-navigation
```

Preview is the default. Repeat with `--write` to create a new
`.material-plugins/integration/` directory. Use `--project` to select an existing
project and `--out` to select a fresh relative output directory. No file is
overwritten, and symlink/junction output paths are rejected.

`material-plugins init` and `material-plugins contract` ask guided questions in
a terminal. Noninteractive use requires flags or an answers JSON file:

```sh
material-plugins contract --answers proposal-answers.json
material-plugins contract --answers proposal-answers.json --write
material-plugins check .material-plugins/proposals/article-navigation-v1
```

The root repository README documents the answers format and full contribution
journey. A generated draft leaves unanswered semantics/fixtures marked TODO;
`check` reports those gaps. Passing it checks structure, not runtime behaviour,
security, approval or installation. Copy the proposed files into a contracts
fork and use `merge-request.md`; the assistant does not submit anything.

Templates are bundled data from the canonical contracts repository, with hashes
and provenance. Ordinary use has no network, subprocesses or sibling-checkout
dependency. No package-manager hooks, maintenance prompts or AGENTS files ship.
