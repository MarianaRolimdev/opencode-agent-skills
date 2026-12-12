import os from "node:os";
import path from "node:path";

export function resolveConfigDir(options: { home?: string; configDir?: string } = {}): string {
  if (options.configDir) return path.resolve(options.configDir);
  if (process.env.OPENCODE_CONFIG_DIR || process.env.OPENCODE_CONFIG) {
    throw new Error("OpenCode usa uma localização configurada por ambiente; indica-a explicitamente com --config-dir.");
  }
  const home = options.home ?? os.homedir();
  return path.join(home, ".config", "opencode");
}

export function skillRoot(options: { home?: string; configDir?: string; project?: string }): string {
  if (options.project) return path.join(path.resolve(options.project), ".opencode", "skills");
  return path.join(resolveConfigDir(options), "skills");
}

export function guidelineDestination(configDir: string): string {
  return path.join(configDir, "AGENTS.opencode-skills.md");
}

export function instructionsEntry(filePath: string): string {
  return filePath.replaceAll("\\", "/");
}
