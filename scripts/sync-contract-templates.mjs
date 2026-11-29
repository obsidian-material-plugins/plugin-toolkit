import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";

const source = process.argv[2];
if (!source) throw new Error("Supply an explicit contracts checkout directory. This is a maintainer-only command.");
const root = path.resolve(import.meta.dirname, "..");
const files = ["README.md", "specification.md.tpl", "merge-request.md.tpl", "proposal.schema.json"];
const destination = path.join(root, "packages/cli/templates/contract");
await fs.mkdir(destination, { recursive: true });
const hashes = {};
for (const name of files) {
  const bytes = await fs.readFile(path.join(source, "templates/contract", name));
  hashes[name] = createHash("sha256").update(bytes).digest("hex");
  await fs.writeFile(path.join(destination, name), bytes);
}
await fs.writeFile(path.join(destination, "provenance.json"), JSON.stringify({
  sourceRepository: "https://github.com/obsidian-material-plugins/plugin-contracts",
  sourceDirectory: "templates/contract", sourceState: "unreleased-local-snapshot",
  sourcePackageVersion: JSON.parse(await fs.readFile(path.join(source, "package.json"), "utf8")).version,
  licence: "0BSD", files: hashes
}, null, 2) + "\n");
console.log("Updated the explicit data-only template snapshot; review diffs before release.");
