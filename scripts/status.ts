import fs from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { resolveConfigDir, skillRoot } from "../adapters/opencode.js";
import { activeDefaultProfile } from "./config.js";
import { hashDirectory, hashFile } from "./files.js";
import { manifestStatus } from "./sync.js";
import type { CliOptions } from "./types.js";

export async function status(options: CliOptions): Promise<void> {
  const manifest = await manifestStatus(options.home);
  const profile = options.profile ?? await activeDefaultProfile(options.repo);
  const entries = [];
  for (const [key, entry] of Object.entries(manifest.entries)) {
    const exists = await fs.lstat(entry.destination).then(() => true).catch(() => false);
    const actualHash = exists && entry.mode === "copy"
      ? key === "global:guidelines" ? await hashFile(entry.destination) : await hashDirectory(entry.destination)
      : undefined;
    entries.push({ key, destination: entry.destination, state: !exists ? "missing" : actualHash && actualHash !== entry.hash ? "locally-edited" : "managed", hash: entry.hash });
  }
  const result = {
    opencodeOnPath: spawnSync(process.platform === "win32" ? "where.exe" : "which", ["opencode"], { stdio: "ignore" }).status === 0,
    profile,
    configDir: resolveConfigDir({ home: options.home, configDir: options.configDir }),
    skillRoot: skillRoot({ home: options.home, configDir: options.configDir }),
    entries,
    warning: "A presença dos ficheiros no sistema não prova que o OpenCode carregou as skills.",
  };
  if (options.json) console.log(JSON.stringify(result, null, 2));
  else {
    console.log(`OpenCode no PATH: ${result.opencodeOnPath ? "sim" : "não"}`);
    console.log(`Perfil activo: ${profile}`);
    console.log(`Configuração: ${result.configDir}`);
    console.log(`Destino de skills: ${result.skillRoot}`);
    for (const entry of entries) console.log(`${entry.state}: ${entry.destination}`);
    console.log(`Aviso: ${result.warning}`);
  }
}
