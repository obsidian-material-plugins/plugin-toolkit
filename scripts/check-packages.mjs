import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";

const root = path.resolve(import.meta.dirname, "..");
const artifactDirectory = path.join(root, ".artifacts");
await fs.mkdir(artifactDirectory, { recursive: true });
const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error("Run through npm run pack:check.");
function run(args, cwd = root) {
  const result = spawnSync(process.execPath, [npmCli, ...args], { cwd, encoding: "utf8", timeout: 60000, env: { ...process.env, NODE_PATH: "" } });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return result.stdout;
}
const archives = [];
for (const name of ["cli", "obsidian-ui"]) {
  const records = JSON.parse(run(["pack", "--json", "--ignore-scripts", "--pack-destination", artifactDirectory], path.join(root, "packages", name)));
  const record = records[0];
  for (const { path: filename } of record.files) {
    assert.doesNotMatch(filename, /(^|\/)(AGENTS\.md|\.github|\.gitlab|prompts|test|scripts|node_modules)(\/|$)/i);
    assert.ok(/^(package\.json|README\.md|LICENSE|styles\.css|src\/|bin\/|templates\/)/.test(filename), filename);
  }
  const pkg = JSON.parse(await fs.readFile(path.join(root, "packages", name, "package.json"), "utf8"));
  assert.ok(!pkg.scripts?.preinstall && !pkg.scripts?.install && !pkg.scripts?.postinstall);
  assert.ok(!pkg.dependencies && !pkg.optionalDependencies);
  archives.push(path.join(artifactDirectory, record.filename));
  console.log(`${record.name}: ${record.files.length} allowlisted files; ${record.integrity}`);
}
const templateDirectory = path.join(root, "packages/cli/templates/contract");
const provenance = JSON.parse(await fs.readFile(path.join(templateDirectory, "provenance.json"), "utf8"));
for (const [name, hash] of Object.entries(provenance.files)) assert.equal(createHash("sha256").update(await fs.readFile(path.join(templateDirectory, name))).digest("hex"), hash);

const consumer = await fs.mkdtemp(path.join(os.tmpdir(), "material-plugins-packed-"));
try {
  await fs.writeFile(path.join(consumer, "package.json"), '{"name":"isolated-package-proof","private":true,"type":"module"}');
  run(["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund", ...archives], consumer);
  const cli = path.join(consumer, "node_modules/@obsidian-material-plugins/plugin-toolkit/bin/material-plugins.mjs");
  const result = spawnSync(process.execPath, [cli, "init", "--host", "quartz", "--starting-point", "extension", "--repository", "https://github.com/example/quartz-extension", "--write"], { cwd: consumer, encoding: "utf8", timeout: 10000 });
  assert.equal(result.status, 0, result.stderr);
  const config = JSON.parse(await fs.readFile(path.join(consumer, ".material-plugins/integration/integration.json"), "utf8"));
  assert.equal(config.host, "quartz");
  const smoke = spawnSync(process.execPath, ["--input-type=module", "-e", "const ui = await import('@obsidian-material-plugins/obsidian-ui'); const cli = await import('@obsidian-material-plugins/plugin-toolkit/proposal'); if(typeof ui.createSettingsSurface !== 'function' || typeof cli.proposalFiles !== 'function') process.exit(1); const f = await cli.proposalFiles({contractId:'example',title:'Example',summary:'Portable example.',hosts:['quartz'],startingPoint:'original',repositories:{quartz:'https://github.com/example/quartz-example'}}); if(!f['merge-request.md']) process.exit(1);"], { cwd: consumer, encoding: "utf8", env: { ...process.env, NODE_PATH: "" }, timeout: 10000 });
  assert.equal(smoke.status, 0, smoke.stderr);
  console.log("Both actual tarballs installed offline in an isolated consumer; Quartz CLI writes and both public module imports pass.");
} finally {
  // Only this freshly allocated OS-temp directory is removed.
  const resolved = await fs.realpath(consumer);
  const tempRoot = await fs.realpath(os.tmpdir());
  assert.equal(path.dirname(resolved), tempRoot);
  assert.ok(path.basename(resolved).startsWith("material-plugins-packed-"));
  await fs.rm(resolved, { recursive: true, force: true });
}
