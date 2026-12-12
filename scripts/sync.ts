import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { activeDefaultProfile, readJson, resolveProfile } from "./config.js";
import { copyDirectory, hasSymlinkComponent, hashDirectory, hashFile, lstatIfExists } from "./files.js";
import { guidelineDestination, skillRoot } from "../adapters/opencode.js";
import type { CliOptions, Manifest, ManifestEntry } from "./types.js";
import { validateRepository } from "./validate.js";

const emptyManifest: Manifest = { version: 1, entries: {} };

async function loadManifest(file: string): Promise<Manifest> {
  try {
    const manifest = await readJson<Manifest>(file);
    if (manifest.version !== 1 || typeof manifest.entries !== "object") throw new Error("Formato de manifesto inválido.");
    return manifest;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return structuredClone(emptyManifest);
    throw error;
  }
}

async function atomicJson(file: string, data: unknown): Promise<void> {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const temp = `${file}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(temp, `${JSON.stringify(data, null, 2)}\n`, { flag: "wx" });
  await fs.rename(temp, file);
}

function assertInside(base: string, candidate: string): void {
  const relative = path.relative(path.resolve(base), path.resolve(candidate));
  if (relative.startsWith("..") || path.isAbsolute(relative)) throw new Error(`Destino fora da raiz permitida: ${candidate}`);
}

export async function sync(options: CliOptions): Promise<void> {
  const repo = path.resolve(options.repo);
  const problems = await validateRepository(repo);
  if (problems.length) throw new Error(problems.map((issue) => `${issue.file}: ${issue.message}`).join("\n"));
  const profileName = options.profile ?? await activeDefaultProfile(repo);
  const profile = await resolveProfile(repo, profileName);
  const selectedGuidelines = options.guidelines ? profile.guidelines : [];
  const targetRoot = skillRoot({ home: options.home, configDir: options.configDir, project: options.project });
  const stateRoot = path.join(options.home, ".opencode-skills", "state");
  const manifestPath = path.join(stateRoot, "manifest.json");
  const manifest = await loadManifest(manifestPath);
  const transactionId = crypto.randomUUID();
  const nextEntries: Record<string, ManifestEntry> = { ...manifest.entries };
  const operations: Array<{ name: string; source: string; destination: string; hash: string }> = [];

  if (options.project) {
    throw new Error("A sincronização de projecto ainda não está activa: exige validação de origem Git e autorização por origin.");
  }
  if (options.mode === "symlink") throw new Error("O modo symlink ainda não está disponível; usa o modo copy, que é o predefinido.");
  if (await hasSymlinkComponent(targetRoot)) throw new Error(`O destino contém uma ligação simbólica: ${targetRoot}`);

  for (const name of profile.skills) {
    const source = path.join(repo, "skills", name);
    const destination = path.join(targetRoot, name);
    assertInside(targetRoot, destination);
    if (await hasSymlinkComponent(path.dirname(destination))) throw new Error(`Componente de destino é ligação simbólica: ${destination}`);
    const hash = await hashDirectory(source);
    for (const alternateRoot of [
      path.join(options.home, ".claude", "skills"),
      path.join(options.home, ".agents", "skills"),
    ]) {
      const alternate = path.join(alternateRoot, name);
      if (await lstatIfExists(alternate)) {
        throw new Error(`Colisão com skill descoberta noutro directório: ${alternate}`);
      }
    }
    const previous = manifest.entries[`global:${name}`];
    const existing = await lstatIfExists(destination);
    if (existing && !previous) throw new Error(`Colisão: destino não gerido já existe: ${destination}`);
    if (previous && path.resolve(previous.destination) !== path.resolve(destination)) {
      throw new Error(`O destino mudou para a skill gerida ${name}; usa uninstall antes de mudar de destino.`);
    }
    if (existing && previous) {
      if (!existing.isDirectory() || existing.isSymbolicLink()) throw new Error(`Destino gerido não é uma pasta normal: ${destination}`);
      const deployedHash = await hashDirectory(destination);
      if (deployedHash !== previous.hash) throw new Error(`Alteração local detectada na skill gerida: ${destination}`);
      if (deployedHash === hash) continue;
    }
    operations.push({ name, source, destination, hash });
  }

  let guidelineOperation: { source: string; destination: string; hash: string; content: string } | undefined;
  if (selectedGuidelines.length) {
    const combined = selectedGuidelines.map((item) => {
      if (path.isAbsolute(item) || item.split(/[\\/]/).includes("..")) throw new Error(`Caminho de guideline inválido: ${item}`);
      return fs.readFile(path.join(repo, item), "utf8");
    });
    const content = (await Promise.all(combined)).map((item) => item.trim()).join("\n\n---\n\n");
    const destination = guidelineDestination(options.configDir ?? path.join(options.home, ".config", "opencode"));
    if (await hasSymlinkComponent(path.dirname(destination))) {
      throw new Error(`O destino das guidelines contém uma ligação simbólica: ${destination}`);
    }
    const previous = manifest.entries["global:guidelines"];
    const existing = await lstatIfExists(destination);
    if (existing && !previous) {
      console.log(`Guidelines ignoradas: destino não gerido já existe: ${destination}`);
    } else if (existing && previous) {
      if (await hashFile(destination) !== previous.hash) {
        throw new Error(`Alteração local detectada nas guidelines geridas: ${destination}`);
      }
      const hash = crypto.createHash("sha256").update(content).digest("hex");
      if (hash !== previous.hash) guidelineOperation = { source: "selected guidelines", destination, hash, content };
    } else {
      guidelineOperation = { source: "selected guidelines", destination, hash: crypto.createHash("sha256").update(content).digest("hex"), content };
    }
    if (guidelineOperation) {
      nextEntries["global:guidelines"] = {
        source: "selected guidelines", scope: "global", profile: profileName, revision: null, transactionId,
        destination, mode: "copy", hash: guidelineOperation.hash,
      };
    }
  }

  console.log(`Perfil: ${profileName}`);
  for (const operation of operations) console.log(`${options.dryRun ? "Criaria" : "Instalará"} ${operation.name} -> ${operation.destination}`);
  if (guidelineOperation) console.log(`${options.dryRun ? "Criaria" : "Instalará"} guidelines -> ${guidelineOperation.destination}`);
  if (options.guidelines && selectedGuidelines.length) {
    const pathForEntry = guidelineOperation?.destination ?? guidelineDestination(options.configDir ?? path.join(options.home, ".config", "opencode"));
    console.log(`Entrada instructions a adicionar manualmente em opencode.json: "${pathForEntry.replaceAll("\\", "/")}"`);
  }
  if (options.dryRun) return;

  const lock = path.join(stateRoot, "sync.lock");
  await fs.mkdir(stateRoot, { recursive: true });
  let lockHandle: Awaited<ReturnType<typeof fs.open>>;
  try {
    lockHandle = await fs.open(lock, "wx");
  } catch {
    throw new Error(`Existe um lock de sincronização: ${lock}. Verifica se outra execução está activa.`);
  }
  try {
    const journal = {
      version: 1,
      transactionId,
      startedAt: new Date().toISOString(),
      destinations: [...operations.map((item) => item.destination), ...(guidelineOperation ? [guidelineOperation.destination] : [])],
    };
    await atomicJson(path.join(stateRoot, "journal.json"), journal);
    const staged: Array<{ stage: string; destination: string; backup?: string }> = [];
    try {
      for (const operation of operations) {
        await fs.mkdir(path.dirname(operation.destination), { recursive: true });
        const stage = path.join(path.dirname(operation.destination), `.${operation.name}.${transactionId}.stage`);
        await copyDirectory(operation.source, stage);
        const old = await lstatIfExists(operation.destination);
        const backup = old ? path.join(path.dirname(operation.destination), `.${operation.name}.${transactionId}.backup`) : undefined;
        if (backup) await fs.rename(operation.destination, backup);
        staged.push({ stage, destination: operation.destination, backup });
        await fs.rename(stage, operation.destination);
        nextEntries[`global:${operation.name}`] = {
          source: path.relative(repo, operation.source), scope: "global", profile: profileName, revision: null, transactionId,
          destination: operation.destination, mode: "copy", hash: operation.hash,
        };
      }
      if (guidelineOperation) {
        const destination = guidelineOperation.destination;
        await fs.mkdir(path.dirname(destination), { recursive: true });
        const stage = `${destination}.${transactionId}.stage`;
        await fs.writeFile(stage, guidelineOperation.content, { flag: "wx" });
        const old = await lstatIfExists(destination);
        const backup = old ? `${destination}.${transactionId}.backup` : undefined;
        if (backup) await fs.rename(destination, backup);
        staged.push({ stage, destination, backup });
        await fs.rename(stage, destination);
      }
      await atomicJson(manifestPath, { version: 1, entries: nextEntries, previous: manifest.entries });
      for (const item of staged) {
        if (item.backup) await fs.rm(item.backup, { recursive: true, force: true }).catch((error) => {
          console.warn(`Não foi possível remover backup ${item.backup}: ${String(error)}`);
        });
      }
      await fs.rm(path.join(stateRoot, "journal.json"), { force: true }).catch((error) => {
        console.warn(`Não foi possível remover o journal: ${String(error)}`);
      });
      console.log("Sincronização concluída.");
    } catch (error) {
      for (const item of staged.reverse()) {
        await fs.rm(item.destination, { recursive: true, force: true }).catch(() => undefined);
        if (item.backup) await fs.rename(item.backup, item.destination).catch(() => undefined);
        await fs.rm(item.stage, { recursive: true, force: true }).catch(() => undefined);
      }
      throw error;
    }
  } finally {
    await lockHandle.close();
    await fs.rm(lock, { force: true });
  }
}

export async function manifestStatus(home: string): Promise<Manifest> {
  return loadManifest(path.join(home, ".opencode-skills", "state", "manifest.json"));
}
