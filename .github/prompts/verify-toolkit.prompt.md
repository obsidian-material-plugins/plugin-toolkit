---
name: verify-toolkit
description: Verify packages, proposal intake and remaining integration gates
---

Read ../../AGENTS.md and ../IMPLEMENTATION_PLAN.md. Run npm ci, npm test and
npm run pack:check in this repository. Verify actual packed installation and
file allowlists, including no AGENTS/prompts/maintenance scripts or hooks.
Exercise both hosts and all three starting points. Check preview, overwrite,
path/junction rejection, incomplete drafts, complete proposals and errors.
When a trusted contracts checkout is explicitly provided, use the maintainer
integration check; never make ordinary consumers depend on it. Verify trusted
intake decisions with mocked APIs, not live comments or closures. Native type
compatibility is separate from UI runtime checks. Record actual native consumer
results before closing T06/T07, and keep unpublished artifacts labelled as such.
Update ../VERIFICATION.md with the exact checks, limitations and next open item.
