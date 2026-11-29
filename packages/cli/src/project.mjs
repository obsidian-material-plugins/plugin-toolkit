import fs from "node:fs/promises";
import path from "node:path";

export const hosts = ["obsidian", "quartz", "both"];
export const startingPoints = ["original", "fork", "extension"];

export function repositoryUrl(value) {
  return typeof value === "string" && /^https:\/\/github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/.test(value)
    && !value.endsWith("/.") && !value.endsWith("/..");
}

export function integrationFiles({ host, startingPoint, repository }) {
  if (!hosts.includes(host)) throw new Error("Choose host: obsidian, quartz or both.");
  if (!startingPoints.includes(startingPoint)) throw new Error("Choose starting point: original, fork or extension.");
  if (!repositoryUrl(repository)) throw new Error("Supply a public HTTPS GitHub repository URL without query, fragment or credentials.");
  const config = { schemaVersion: 1, host, startingPoint, repository, contracts: [], contributorMaintained: true };
  const guidance = [
    "# Material Plugins integration", "",
    `Host: ${host}. Starting point: ${startingPoint}.`, "",
    "The contributor owns this repository, releases and support. This record is",
    "a development plan, not a reviewed provider listing or settings store.", "",
    startingPoint === "fork" ? "Preserve upstream history, attribution, data keys and update/coexistence policy." :
      startingPoint === "extension" ? "Document the required upstream plugin and supported API/version; do not edit private settings or restyle upstream DOM." :
        "Build a small standalone feature from the appropriate host template.", "",
    host === "quartz" ? "Quartz needs no Obsidian UI dependency. Implement the portable contract in a Quartz reader/renderer." :
      "Bundle the pinned Obsidian UI package and scoped stylesheet in your normal plugin assets. A Quartz counterpart uses its own host renderer.", "",
    "Reuse only contracts whose semantics match. For a missing contract, prepare",
    "a draft with the proposal assistant; keep note data and preferences separate.",
    "Keep controls useful without Workspace Sync. Discovery grants no writes.", "",
    "Verify selected host(s), portable fixtures and installation artifacts. A",
    "catalog listing requires exact reviewed release/source evidence for every",
    "claimed host. Ownership and compatibility review are not security guarantees.", ""
  ].join("\n");
  return { "integration.json": JSON.stringify(config, null, 2) + "\n", "README.md": guidance };
}

function inside(root, target) {
  const relative = path.relative(root, target);
  return relative !== "" && !relative.startsWith(`..${path.sep}`) && relative !== ".." && !path.isAbsolute(relative);
}

// The caller chooses a project; generated files never contain this local path.
export async function bundleTarget(project, output, files) {
  const root = await fs.realpath(project);
  if (!output || path.isAbsolute(output) || /[\\:\0]/.test(output)) throw new Error("Output must be a relative directory using forward slashes.");
  const target = path.resolve(root, output);
  if (!inside(root, target)) throw new Error("Output must stay inside the selected project.");
  for (const name of Object.keys(files)) {
    if (!name || path.isAbsolute(name) || /[\\:\0]/.test(name) || !inside(target, path.resolve(target, name))) throw new Error("Unsafe generated filename.");
  }
  // Walk from the project root so a parent file is reported consistently across platforms.
  for (const relative of [output, ...Object.keys(files).map(name => `${output}/${name}`)]) {
    const parts = path.relative(root, path.resolve(root, relative)).split(path.sep);
    let current = root;
    for (const part of parts) {
      current = path.join(current, part);
      try {
        const info = await fs.lstat(current);
        if (info.isSymbolicLink()) throw new Error("Refusing a symbolic-link or junction output path.");
        if (current === target) throw new Error("Output already exists; choose a fresh directory. Nothing was overwritten.");
        if (!info.isDirectory()) throw new Error("Output overlaps an existing file.");
      } catch (error) { if (error.code !== "ENOENT") throw error; }
    }
  }
  return target;
}

export async function writeBundle(project, output, files) {
  const target = await bundleTarget(project, output, files);
  // No recursive removal or replacement is used. Existing projects are preserved.
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.mkdir(target);
  for (const [name, contents] of Object.entries(files)) {
    const destination = path.join(target, name);
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, contents, { flag: "wx" });
  }
  return target;
}
