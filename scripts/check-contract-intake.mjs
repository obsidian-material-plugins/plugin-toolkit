// Optional maintainer integration check; ordinary consumers need no checkout.
import path from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { proposalFiles } from "../packages/cli/src/proposal.mjs";

if (!process.argv[2]) throw new Error("Supply an explicit trusted contracts checkout directory.");
const { inspectContractProposal } = await import(pathToFileURL(path.resolve(process.argv[2], "scripts/proposal-intake.mjs")));
const answers = {
  contractId: "example-navigation", title: "Example navigation", summary: "Portable navigation display.", hosts: ["quartz"],
  startingPoint: "extension", repositories: { quartz: "https://github.com/example/quartz-navigation" },
  semantics: "A boolean controls rendering; document links remain distinct.", ownership: "The reader does not edit notes.",
  defaults: "Missing defaults to true; empty is invalid.", invalidBehavior: "Report non-booleans as invalid.",
  inheritance: "A local value overrides the global value with the same key.",
  upstream: "The extension requires its documented upstream runtime API.", coexistence: "Only its own renderer is changed.",
  cases: [{ id: "enabled", valid: true, input: true }, { id: "invalid", valid: false, input: "yes" }]
};
const generated = await proposalFiles(answers);
const packetName = "proposals/example-navigation-v1.json";
const changed = [{ status: "added", filename: "contracts/example-navigation/v1/README.md" }, { status: "added", filename: packetName }];
generated["catalog.json"] = JSON.stringify({ catalogVersion: 1, contracts: [JSON.parse(generated["catalog-entry.json"])] });
const read = async name => generated[name] ?? null;
assert.deepEqual(await inspectContractProposal(changed, read), { applicable: true, errors: [] });
delete generated[packetName];
assert.ok((await inspectContractProposal(changed, read)).errors.length);
console.log("Generated external Quartz extension proposal passes canonical intake; missing metadata is rejected. No remote request or closure performed.");
