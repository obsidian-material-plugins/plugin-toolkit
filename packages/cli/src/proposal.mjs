import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { repositoryUrl, startingPoints } from "./project.mjs";

const templateRoot = fileURLToPath(new URL("../templates/contract/", import.meta.url));
export const semanticFields = ["semantics", "ownership", "defaults", "invalidBehavior", "inheritance", "upstream", "coexistence"];
export const hasPlaceholder = text => /\bTODO\b|\bREPLACE_ME\b|\{\{[^}]+\}\}/i.test(text);

export function validateAnswers(answers) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(answers.contractId ?? "") || answers.contractId.length > 80) throw new Error("Contract ID must be lowercase words separated by hyphens (at most 80 characters).");
  if (!Number.isInteger(answers.contractVersion ?? 1) || (answers.contractVersion ?? 1) < 1) throw new Error("Contract version must be a positive integer.");
  for (const [key, max] of [["title", 120], ["summary", 500]]) {
    if (typeof answers[key] !== "string" || !answers[key].trim() || answers[key].length > max || /[\r\n<>`]/.test(answers[key])) throw new Error(`${key} must be nonempty plain text, at most ${max} characters.`);
  }
  if (!["document", "runtime-capability"].includes(answers.kind ?? "document")) throw new Error("Kind must be document or runtime-capability.");
  if (!Array.isArray(answers.hosts) || !answers.hosts.length || answers.hosts.length > 2 || new Set(answers.hosts).size !== answers.hosts.length || answers.hosts.some(h => !["obsidian", "quartz"].includes(h))) throw new Error("Hosts must contain obsidian, quartz, or both, without duplicates.");
  if (!startingPoints.includes(answers.startingPoint)) throw new Error("Choose original, fork or extension.");
  const repositories = answers.repositories;
  if (!repositories || Object.keys(repositories).some(h => !answers.hosts.includes(h)) || answers.hosts.some(h => !repositoryUrl(repositories[h]))) throw new Error("Provide a public GitHub repository URL for each claimed host, and no extra host.");
  for (const key of semanticFields) if (answers[key] !== undefined && (typeof answers[key] !== "string" || !answers[key].trim() || answers[key].length > 12000)) throw new Error(`${key} must be nonempty text (at most 12000 characters).`);
}

export async function proposalFiles(answers) {
  validateAnswers(answers);
  const version = answers.contractVersion ?? 1;
  const reference = `${answers.contractId}/v${version}`;
  const specification = `contracts/${reference}/README.md`;
  const fixtures = `fixtures/${reference}/cases.json`;
  const proposal = {
    schemaVersion: 1, contractId: answers.contractId, contractVersion: version,
    title: answers.title, summary: answers.summary, kind: answers.kind ?? "document",
    hosts: answers.hosts, startingPoint: answers.startingPoint,
    repositories: answers.repositories, specification, fixtures
  };
  const values = { ...answers, contractVersion: String(version), hosts: answers.hosts.join(", "),
    repositories: answers.hosts.map(h => `- ${h}: ${answers.repositories[h]}`).join("\n") };
  for (const key of semanticFields) values[key] ??= `TODO: define ${key}.`;
  const render = async name => (await fs.readFile(path.join(templateRoot, name), "utf8"))
    .replace(/\{\{(\w+)\}\}/g, (_, key) => String(values[key] ?? `TODO: ${key}`));
  const corpus = { contract: reference, cases: answers.cases ?? [
    { id: "replace-valid-example", valid: true, input: { TODO: "Supply a real valid input" } },
    { id: "replace-invalid-example", valid: false, input: { TODO: "Supply a real invalid input" } }
  ] };
  const entry = { id: answers.contractId, kind: proposal.kind, versions: [{ version, status: "draft", specification, fixtures }] };
  return {
    [specification]: await render("specification.md.tpl"),
    [fixtures]: JSON.stringify(corpus, null, 2) + "\n",
    [`proposals/${answers.contractId}-v${version}.json`]: JSON.stringify(proposal, null, 2) + "\n",
    "catalog-entry.json": JSON.stringify(entry, null, 2) + "\n",
    "merge-request.md": await render("merge-request.md.tpl"),
    "README.md": await fs.readFile(path.join(templateRoot, "README.md"), "utf8")
  };
}

export function checkProposal(proposal, specification, corpus, entry) {
  const errors = [];
  try { validateAnswers(proposal); } catch (error) { errors.push(error.message); }
  const reference = `${proposal.contractId}/v${proposal.contractVersion}`;
  const allowed = new Set(["schemaVersion", "contractId", "contractVersion", "title", "summary", "kind", "hosts", "startingPoint", "repositories", "specification", "fixtures"]);
  if (Object.keys(proposal).some(key => !allowed.has(key))) errors.push("Remove unsupported proposal metadata fields.");
  if (hasPlaceholder(JSON.stringify(proposal))) errors.push("Replace all TODO markers in proposal metadata.");
  if (proposal.schemaVersion !== 1 || proposal.specification !== `contracts/${reference}/README.md` || proposal.fixtures !== `fixtures/${reference}/cases.json`) errors.push("Proposal identity and paths must match schema version 1.");
  if (hasPlaceholder(specification)) errors.push("Replace all TODO markers in the specification.");
  if (hasPlaceholder(JSON.stringify(corpus))) errors.push("Replace the example fixtures with meaningful valid/invalid cases.");
  if (corpus.contract !== reference || !Array.isArray(corpus.cases) || !corpus.cases.some(c => c?.valid === true) || !corpus.cases.some(c => c?.valid === false)) errors.push("Fixtures must match the contract and include valid and invalid cases.");
  else if (new Set(corpus.cases.map(c => c?.id)).size !== corpus.cases.length || corpus.cases.some(c => !c || typeof c.id !== "string" || !c.id || typeof c.valid !== "boolean" || !("input" in c))) errors.push("Fixtures require unique IDs, boolean validity and an input.");
  const version = entry?.versions?.find(v => v.version === proposal.contractVersion);
  if (entry?.id !== proposal.contractId || entry?.kind !== proposal.kind || version?.specification !== proposal.specification || version?.fixtures !== proposal.fixtures || version?.status !== "draft") errors.push("Draft catalog entry must agree with the proposal.");
  return errors;
}

export async function checkProposalDirectory(directory) {
  const root = await fs.realpath(directory);
  const names = await fs.readdir(path.join(root, "proposals"));
  const proposals = names.filter(name => name.endsWith(".json"));
  if (proposals.length !== 1) throw new Error("Expected one proposal metadata file.");
  const read = async relative => {
    if (typeof relative !== "string" || path.isAbsolute(relative) || /[\\:\0]/.test(relative) || relative.split("/").includes("..")) throw new Error("Unsafe proposal input path.");
    const target = await fs.realpath(path.join(root, relative));
    const rel = path.relative(root, target);
    if (rel.startsWith(`..${path.sep}`) || rel === ".." || path.isAbsolute(rel)) throw new Error("Proposal input escapes its directory.");
    if ((await fs.stat(target)).size > 256 * 1024) throw new Error("Proposal files must be at most 256 KiB each.");
    return fs.readFile(target, "utf8");
  };
  const proposal = JSON.parse(await read(`proposals/${proposals[0]}`));
  // Validate identity before following metadata paths.
  validateAnswers(proposal);
  return checkProposal(proposal, await read(proposal.specification), JSON.parse(await read(proposal.fixtures)), JSON.parse(await read("catalog-entry.json")));
}
