// Optional maintainer check against an explicitly supplied installed host API.
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const [obsidianDeclarations, compiler] = process.argv.slice(2);
if (!obsidianDeclarations || !compiler) throw new Error("Supply obsidian.d.ts and the TypeScript compiler entry point.");
const root = path.resolve(import.meta.dirname, "..");
const directory = await fs.mkdtemp(path.join(os.tmpdir(), "material-plugins-types-"));
try {
  await fs.mkdir(path.join(directory, "node_modules/obsidian"), { recursive: true });
  await fs.copyFile(obsidianDeclarations, path.join(directory, "node_modules/obsidian/index.d.ts"));
  await fs.writeFile(path.join(directory, "node_modules/obsidian/package.json"), '{"name":"obsidian","version":"0.0.0","types":"index.d.ts"}');
  await fs.writeFile(path.join(directory, "package.json"), '{"type":"module"}');
  await fs.writeFile(path.join(directory, "example.ts"), [
    'import { Setting, type SettingDefinitionRender } from "obsidian";',
    'import { createSettingsSurface, enhanceSetting } from "@obsidian-material-plugins/obsidian-ui";',
    'declare const container: HTMLElement;',
    'const surface = createSettingsSurface(container, { Setting, title: "Example" });',
    'surface.row({ name: "Toggle" }).setting.addToggle(toggle => toggle.setValue(true).onChange(value => console.log(value)));',
    'surface.action({ name: "Save", label: "Save", run: async () => {} });',
    'surface.dispose();',
    'const definition: SettingDefinitionRender = { name: "Existing row", render(setting) { const row = enhanceSetting(setting); row.addAction({ label: "Recheck", run: () => row.setContext({owner: "Active"}) }); return () => row.dispose(); } };',
    'void definition;'
  ].join("\n"));
  await fs.writeFile(path.join(directory, "tsconfig.json"), JSON.stringify({
    compilerOptions: { strict: true, noEmit: true, skipLibCheck: true, target: "ES2022", module: "NodeNext", moduleResolution: "NodeNext", lib: ["ES2022", "DOM"], paths: { "@obsidian-material-plugins/obsidian-ui": [path.join(root, "packages/obsidian-ui/src/index.d.ts")] } },
    files: ["example.ts"]
  }));
  const result = spawnSync(process.execPath, [path.resolve(compiler), "--project", path.join(directory, "tsconfig.json")], { cwd: directory, encoding: "utf8", timeout: 20000 });
  assert.equal(result.status, 0, result.stdout || result.stderr);
  console.log("Consumer example type-checks against the supplied native Obsidian Setting API. This is not a native runtime proof.");
} finally {
  const resolved = await fs.realpath(directory);
  assert.equal(path.dirname(resolved), await fs.realpath(os.tmpdir()));
  assert.ok(path.basename(resolved).startsWith("material-plugins-types-"));
  await fs.rm(resolved, { recursive: true, force: true });
}
