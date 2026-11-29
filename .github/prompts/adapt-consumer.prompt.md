---
name: adapt-consumer
description: Integrate toolkit packages into an explicitly selected consumer
---

Read the toolkit AGENTS.md and implementation plan, then the target project's
own instructions/status/remotes. Determine host and starting point: original,
fork or extension. Preserve upstream identity, licence, keys and history; an
extension must use a supported API and remain clear about its prerequisite.
Run the CLI in preview first. Do not copy toolkit maintenance instructions or
its repository layout into the consumer. Quartz-only projects need CLI tooling,
not the Obsidian UI dependency. Obsidian plugins bundle a pinned UI package and
CSS; no additional installed plugin supplies it. Connect native components to
existing controllers, preserving ownership checks and standalone behaviour.
Use contract fixtures and actual host checks; test the optional coordinator
absent/present. Never infer runtime write permission from discovery metadata.
Record packed source/version/hash and verify the selected artifact. Publication
and source transfers require their own authorization.
