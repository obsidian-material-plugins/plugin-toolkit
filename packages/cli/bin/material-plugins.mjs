#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { createInterface } from "node:readline/promises";
import { integrationFiles, bundleTarget, writeBundle, hosts, startingPoints } from "../src/project.mjs";
import { proposalFiles, checkProposalDirectory } from "../src/proposal.mjs";

const help = `Material Plugins development assistant (local-only preview)

material-plugins init --host obsidian|quartz|both --starting-point original|fork|extension --repository URL [--write]
material-plugins contract [--answers answers.json] [--write]
material-plugins check PROPOSAL_DIRECTORY

init and contract are guided when run in a terminal. Without --write they only
preview filenames. --project DIRECTORY selects an existing project (default .).
--out RELATIVE_DIRECTORY selects a fresh output directory. Existing files are
never replaced. No dependencies, Git settings or plugin code are modified.
No network requests, package installation or PR submission are performed.
`;

function parse(args) {
  const result = { command: args.shift(), write: false };
  const valued = new Set(["host", "starting-point", "repository", "answers", "project", "out"]);
  while (args.length) {
    const flag = args.shift();
    if (flag === "--write") result.write = true;
    else if (flag?.startsWith("--") && valued.has(flag.slice(2)) && args[0] && !args[0].startsWith("--")) result[flag.slice(2)] = args.shift();
    else if (result.command === "check" && !result.directory && !flag.startsWith("--")) result.directory = flag;
    else throw new Error(`Unknown or incomplete option: ${flag}. Run --help.`);
  }
  return result;
}

async function main() {
  if (!process.argv[2] || ["--help", "help"].includes(process.argv[2])) return console.log(help);
  if (process.argv[2] === "--version") return console.log("0.1.0");
  const options = parse(process.argv.slice(2));
  if (options.command === "check") {
    if (!options.directory) throw new Error("Supply a proposal directory.");
    const errors = await checkProposalDirectory(path.resolve(options.project ?? ".", options.directory));
    if (errors.length) throw new Error(errors.map(e => `- ${e}`).join("\n"));
    return console.log("Draft structure is complete. Semantic, host and provider reviews are still required.");
  }
  if (!["init", "contract"].includes(options.command)) throw new Error("Choose init, contract or check. Run --help.");
  let terminal;
  const ask = async (label, choices) => {
    if (!process.stdin.isTTY) throw new Error("Guided questions need a terminal; supply all init flags or contract --answers FILE.");
    terminal ??= createInterface({ input: process.stdin, output: process.stdout });
    const value = (await terminal.question(`${label}${choices ? ` (${choices.join(" / ")})` : ""}: `)).trim();
    if (!value || (choices && !choices.includes(value))) throw new Error(`Please supply ${label.toLowerCase()}${choices ? ` from: ${choices.join(", ")}` : ""}.`);
    return value;
  };
  let files, output;
  try {
    if (options.command === "init") {
      const host = options.host ?? await ask("Host", hosts);
      const startingPoint = options["starting-point"] ?? await ask("Starting point", startingPoints);
      const repository = options.repository ?? await ask("Your GitHub repository URL");
      files = integrationFiles({ host, startingPoint, repository });
      output = options.out ?? ".material-plugins/integration";
    } else {
      let answers;
      if (options.answers) {
        if ((await fs.stat(options.answers)).size > 128 * 1024) throw new Error("Answers file must be at most 128 KiB.");
        answers = JSON.parse(await fs.readFile(options.answers, "utf8"));
      } else {
        answers = {
          contractId: await ask("Contract ID"), title: await ask("Title"), summary: await ask("One-sentence purpose"),
          startingPoint: await ask("Starting point", startingPoints), kind: await ask("Kind", ["document", "runtime-capability"])
        };
        const host = await ask("Hosts", hosts);
        answers.hosts = host === "both" ? ["obsidian", "quartz"] : [host];
        answers.repositories = {};
        for (const h of answers.hosts) answers.repositories[h] = await ask(`${h} GitHub repository URL`);
        console.log("The generated draft will mark remaining semantic details and fixtures for you to complete.");
      }
      files = await proposalFiles(answers);
      output = options.out ?? `.material-plugins/proposals/${answers.contractId}-v${answers.contractVersion ?? 1}`;
    }
    const project = options.project ?? process.cwd();
    await bundleTarget(project, output, files);
    console.log(`${options.write ? "Creating" : "Preview only"}:`);
    for (const name of Object.keys(files)) console.log(`  ${output}/${name}`);
    if (options.write) { await writeBundle(project, output, files); console.log("Created new files. Existing plugin code and configuration were preserved."); }
    else console.log("Run again with --write to create these files.");
  } finally {
    terminal?.close();
    if (terminal) {
      process.stdin.pause();
      // Windows terminal handles can remain referenced after readline closes.
      process.stdin.unref?.();
    }
  }
}

main().catch(error => { console.error(`Material Plugins: ${error.message}`); process.exitCode = 1; });
