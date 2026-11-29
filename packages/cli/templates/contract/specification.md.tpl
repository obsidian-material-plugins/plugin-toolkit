# {{title}} — {{contractId}}/v{{contractVersion}} (draft)

{{summary}}

## Portable data and settings

{{semantics}}

Per-note document relationships and global/local preferences must be described
separately. Preserve upstream property names and explicitly define mappings.

## Ownership and permitted writes

{{ownership}}

## Defaults, missing and invalid values

{{defaults}}

{{invalidBehavior}}

## Scope and inheritance

{{inheritance}}

## Upstream compatibility and coexistence

{{upstream}}

{{coexistence}}

## Host implementations

Claimed hosts: {{hosts}}

{{repositories}}

Each host implements the contract independently. Quartz readers must not edit
authored notes. An optional coordinator does not supply the implementation or
grant write access. An extension must explain its upstream prerequisite and
supported API version. Package versions do not replace contract versions.

## Fixtures and verification

Run the accompanying valid/invalid fixture cases in each implementation's own
tests. Also verify standalone operation and actual host behaviour. Document
intentional host differences. A generated draft is not a reviewed provider.
