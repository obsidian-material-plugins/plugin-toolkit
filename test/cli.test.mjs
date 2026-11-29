import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { integrationFiles, writeBundle } from "../packages/cli/src/project.mjs";
import { proposalFiles, checkProposalDirectory } from "../packages/cli/src/proposal.mjs";

const cli = fileURLToPath(new URL("../packages/cli/bin/material-plugins.mjs", import.meta.url));
const complete = {
  contractId: "example-navigation", title: "Example navigation", summary: "Portable navigation display.",
  hosts: ["obsidian", "quartz"], startingPoint: "fork", repositories: {
    obsidian: "https://github.com/example/obsidian-navigation", quartz: "https://github.com/example/quartz-navigation"
  },
  semantics: "Note relationships are links. The display preference is a boolean, separate from relationships.",
  ownership: "The Obsidian editor owns writes; Quartz is read-only.",
  defaults: "Missing means true; empty is invalid.", invalidBehavior: "Reject non-booleans with an actionable error.",
  inheritance: "A local boolean overrides the global value using the same key.",
  upstream: "Upstream property mappings are preserved.", coexistence: "Only the selected writer may edit relationships.",
  cases: [{ id: "enabled", valid: true, input: true }, { id: "invalid-string", valid: false, input: "yes" }]
};
async function temporary(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "material-plugins-test-"));
  t.after(async () => {
    const resolved = await fs.realpath(root);
    assert.equal(path.dirname(resolved), await fs.realpath(os.tmpdir()));
    assert.ok(path.basename(resolved).startsWith("material-plugins-test-"));
    await fs.rm(resolved, { recursive: true, force: true });
  });
  return root;
}
const run = (cwd, args) => spawnSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8", timeout: 10000 });

test("all hosts and starting points produce portable plans without UI dependency changes", () => {
  for (const host of ["obsidian", "quartz", "both"]) for (const startingPoint of ["original", "fork", "extension"]) {
    const files = integrationFiles({ host, startingPoint, repository: "https://github.com/example/plugin" });
    assert.equal(JSON.parse(files["integration.json"]).contributorMaintained, true);
    assert.doesNotMatch(JSON.stringify(files), /[A-Z]:\\Users\\/);
    assert.ok(!Object.keys(files).some(name => /AGENTS|\.github|package\.json/i.test(name)));
    if (host === "quartz") assert.match(files["README.md"], /no Obsidian UI dependency/);
  }
});
test("preview is read-only; explicit write is additive and a second write refuses overwrite", async t => {
  const root = await temporary(t);
  await fs.writeFile(path.join(root, "package.json"), '{"name":"existing-plugin"}');
  const args = ["init", "--host", "quartz", "--starting-point", "extension", "--repository", "https://github.com/example/plugin"];
  assert.equal(run(root, args).status, 0);
  assert.deepEqual(await fs.readdir(root), ["package.json"]);
  const created = run(root, [...args, "--write"]);
  assert.equal(created.status, 0, created.stderr);
  assert.equal(await fs.readFile(path.join(root, "package.json"), "utf8"), '{"name":"existing-plugin"}');
  const repeated = run(root, [...args, "--write"]);
  assert.notEqual(repeated.status, 0);
  assert.match(repeated.stderr, /already exists/);
});
test("output cannot escape project, target an existing file or traverse a junction", async t => {
  const root = await temporary(t);
  const files = { "README.md": "test" };
  await assert.rejects(writeBundle(root, "../escape", files), /inside/);
  await assert.rejects(writeBundle(root, ".", files), /inside/);
  await assert.rejects(writeBundle(root, "output", { "../escape": "test" }), /filename/);
  await fs.writeFile(path.join(root, "existing"), "keep");
  await assert.rejects(writeBundle(root, "existing/output", files), /existing file/);
  await fs.mkdir(path.join(root, "real"));
  try { await fs.symlink(path.join(root, "real"), path.join(root, "linked"), process.platform === "win32" ? "junction" : "dir"); }
  catch (error) { if (["EPERM", "EACCES"].includes(error.code)) return t.diagnostic("Junction assertion unavailable in this environment; other path assertions passed."); throw error; }
  await assert.rejects(writeBundle(root, "linked/output", files), /symbolic-link|junction/);
});
test("complete answer file produces a checkable proposal; unfinished drafts explain what remains", async t => {
  const root = await temporary(t);
  await writeBundle(root, "complete", await proposalFiles(complete));
  assert.deepEqual(await checkProposalDirectory(path.join(root, "complete")), []);
  const { cases, ...minimal } = complete;
  for (const key of ["semantics", "ownership", "defaults", "invalidBehavior", "inheritance", "upstream", "coexistence"]) delete minimal[key];
  await writeBundle(root, "draft", await proposalFiles(minimal));
  const errors = await checkProposalDirectory(path.join(root, "draft"));
  assert.ok(errors.some(e => /TODO/.test(e)));
  assert.ok(errors.some(e => /fixtures/.test(e)));
  assert.equal(run(root, ["check", "complete"]).status, 0);
  assert.notEqual(run(root, ["check", "draft"]).status, 0);
});
test("noninteractive missing answers fail without hanging, and unsafe identities are rejected", async t => {
  const root = await temporary(t);
  const result = run(root, ["contract"]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /terminal/);
  await assert.rejects(proposalFiles({ ...complete, contractId: "../outside" }), /Contract ID/);
  await assert.rejects(proposalFiles({ ...complete, repositories: { ...complete.repositories, quartz: "https://github.com/example/plugin?execute=something" } }), /repository URL/);
});
