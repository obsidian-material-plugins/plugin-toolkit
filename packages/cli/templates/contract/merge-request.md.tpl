## Contract proposal

- Contract: `{{contractId}}/v{{contractVersion}}`
- Summary: {{summary}}
- Hosts: {{hosts}}
- Starting point: {{startingPoint}}
- Implementation repositories:
{{repositories}}

## Semantic review

- [ ] Existing contracts were checked; this proposal covers a real gap.
- [ ] Ownership, scope, defaults, invalid values and inheritance are specified.
- [ ] Upstream keys, grammar, licence and coexistence have been considered.
- [ ] Per-note data is distinguished from inherited settings.
- [ ] Valid and invalid fixtures are meaningful and all TODO markers are gone.
- [ ] The catalog entry and proposal metadata match the specification.

## Implementation evidence

This can be a draft proposal before releases exist. For an installable provider
listing, link exact reviewed releases/commits and verification for every claimed
host. An Obsidian directory result covers that implementation, not its Quartz
counterpart. Compatibility review is not a security guarantee. Contributors
retain ownership, releases and maintenance of their repositories.

- [ ] This is a specification proposal only; no installation claim is made.
- [ ] OR: separately reviewed provider/release evidence is attached.

## Submission checks

Copy the generated files into a contracts fork, merge `catalog-entry.json` into
`catalog.json` without replacing existing entries, and run `npm ci`, `npm test`,
and `npm run pack:check`. Submit this body with the proposal metadata. Keep the
PR in draft while incomplete. A ready malformed new-contract proposal can be
closed automatically with repair/reopen instructions; passing intake is not
approval or a provider listing.
