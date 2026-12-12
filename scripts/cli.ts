import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { CliOptions } from "./types.js";
import { validateRepository } from "./validate.js";
import { sync } from "./sync.js";
import { status } from "./status.js";

const repoDefault = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const command = args.shift() ?? "help";
const options: CliOptions = {
  repo: repoDefault,
  home: os.homedir(),
  mode: "copy",
  dryRun: false,
  guidelines: false,
  json: false,
};

for (let index = 0; index < args.length; index += 1) {
  const arg = args[index];
  if (arg === "--repo") options.repo = path.resolve(args[++index] ?? "");
  else if (arg === "--home") options.home = path.resolve(args[++index] ?? "");
  else if (arg === "--config-dir") options.configDir = path.resolve(args[++index] ?? "");
  else if (arg === "--project") options.project = path.resolve(args[++index] ?? "");
  else if (arg === "--profile") options.profile = args[++index];
  else if (arg === "--mode") {
    const mode = args[++index];
    if (mode !== "copy" && mode !== "symlink") throw new Error("--mode aceita copy ou symlink.");
    options.mode = mode;
  } else if (arg === "--dry-run") options.dryRun = true;
  else if (arg === "--guidelines") options.guidelines = true;
  else if (arg === "--json") options.json = true;
  else throw new Error(`Opção desconhecida: ${arg}`);
}

async function main(): Promise<void> {
  if (command === "validate") {
    const issues = await validateRepository(options.repo);
    if (issues.length) {
      for (const issue of issues) console.error(`${issue.file}: ${issue.message}`);
      process.exitCode = 1;
    } else console.log("Validação concluída sem problemas.");
  } else if (command === "list") {
    const root = path.join(options.repo, "skills");
    for (const name of await (await import("node:fs/promises")).readdir(root)) {
      const file = path.join(root, name, "SKILL.md");
      const text = await (await import("node:fs/promises")).readFile(file, "utf8").catch(() => "");
      const description = text.match(/^description:\s*(.+)$/m)?.[1]?.trim() ?? "(sem descrição)";
      console.log(`${name}\t${description}`);
    }
  } else if (command === "status") {
    await status(options);
  } else if (command === "sync") {
    await sync(options);
  } else if (["uninstall", "rollback", "recover"].includes(command)) {
    throw new Error(`O comando "${command}" ainda não está implementado nesta versão.`);
  } else {
    console.log(`OpenCode Agent Skills CLI

Comandos: validate, list, status [--json], sync [--dry-run] [--profile NAME] [--guidelines]
Opções: --home PATH, --config-dir PATH, --repo PATH, --project PATH, --mode copy|symlink`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
