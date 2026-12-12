import fs from "node:fs/promises";
import path from "node:path";
import type { Profile } from "./types.js";

export async function readJson<T>(filePath: string): Promise<T> {
  return JSON.parse(await fs.readFile(filePath, "utf8")) as T;
}

export async function resolveProfile(repo: string, name: string): Promise<{ skills: string[]; guidelines: string[] }> {
  const profileFile = path.join(repo, "profiles", "default.json");
  const doc = await readJson<{ version: number; profiles: Record<string, Profile> }>(profileFile);
  if (doc.version !== 1) throw new Error(`Versão de perfis não suportada: ${doc.version}`);
  const visiting = new Set<string>();

  async function visit(profileName: string): Promise<{ skills: string[]; guidelines: string[] }> {
    const profile = doc.profiles[profileName];
    if (!profile) throw new Error(`Perfil desconhecido: ${profileName}`);
    if (visiting.has(profileName)) throw new Error(`Ciclo na herança do perfil: ${profileName}`);
    visiting.add(profileName);
    const parent = profile.extends ? await visit(profile.extends) : { skills: [], guidelines: [] };
    visiting.delete(profileName);
    return {
      skills: [...new Set([...parent.skills, ...(profile.skills ?? [])])],
      guidelines: [...new Set([...parent.guidelines, ...(profile.guidelines ?? [])])],
    };
  }
  return visit(name);
}

export async function activeDefaultProfile(repo: string): Promise<string> {
  const config = await readJson<{ version: number; defaultProfile: string }>(
    path.join(repo, "opencode-skills.config.json"),
  );
  if (config.version !== 1) throw new Error(`Versão de configuração não suportada: ${config.version}`);
  return config.defaultProfile;
}
