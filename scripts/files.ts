import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export async function listFiles(root: string): Promise<string[]> {
  const result: string[] = [];
  async function walk(current: string): Promise<void> {
    for (const entry of await fs.readdir(current, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name === ".git") continue;
      const full = path.join(current, entry.name);
      const stat = await fs.lstat(full);
      if (stat.isSymbolicLink()) throw new Error(`Ligação simbólica não permitida: ${full}`);
      if (stat.isDirectory()) await walk(full);
      else if (stat.isFile()) result.push(path.relative(root, full).split(path.sep).join("/"));
    }
  }
  await walk(root);
  return result.sort();
}

export async function hashDirectory(root: string): Promise<string> {
  const hash = crypto.createHash("sha256");
  for (const relative of await listFiles(root)) {
    const full = path.join(root, ...relative.split("/"));
    const stat = await fs.stat(full);
    hash.update(relative);
    hash.update("\0");
    hash.update(await fs.readFile(full));
    hash.update(stat.mode & 0o111 ? "x" : "-");
    hash.update("\0");
  }
  return hash.digest("hex");
}

export async function hashFile(filePath: string): Promise<string> {
  return crypto.createHash("sha256").update(await fs.readFile(filePath)).digest("hex");
}

export async function copyDirectory(source: string, destination: string): Promise<void> {
  await fs.mkdir(destination, { recursive: false });
  for (const relative of await listFiles(source)) {
    const sourceFile = path.join(source, ...relative.split("/"));
    const destinationFile = path.join(destination, ...relative.split("/"));
    await fs.mkdir(path.dirname(destinationFile), { recursive: true });
    const stat = await fs.stat(sourceFile);
    await fs.copyFile(sourceFile, destinationFile);
    await fs.chmod(destinationFile, stat.mode & 0o777);
  }
}

export function hasSymlinkComponent(filePath: string): Promise<boolean> {
  return (async () => {
    const resolved = path.resolve(filePath);
    const parsed = path.parse(resolved);
    let current = parsed.root;
    for (const part of resolved.slice(parsed.root.length).split(path.sep).filter(Boolean)) {
      current = path.join(current, part);
      try {
        if ((await fs.lstat(current)).isSymbolicLink()) return true;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
        throw error;
      }
    }
    return false;
  })();
}

export async function lstatIfExists(filePath: string): Promise<Awaited<ReturnType<typeof fs.lstat>> | undefined> {
  try {
    return await fs.lstat(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}
