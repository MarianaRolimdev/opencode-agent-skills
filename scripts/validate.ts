import fs from "node:fs/promises";
import path from "node:path";
import YAML from "yaml";
import { listFiles } from "./files.js";

const namePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const secretPatterns = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /\b(?:api[_-]?key|client[_-]?secret|password)\s*[:=]\s*["'][^"']{8,}/i,
  /\bgh[pousr]_[A-Za-z0-9]{30,}\b/,
];

export type ValidationIssue = { file: string; message: string };

export async function validateRepository(repo: string): Promise<ValidationIssue[]> {
  const issues: ValidationIssue[] = [];
  const skillsDir = path.join(repo, "skills");
  const skillDirs = await fs.readdir(skillsDir, { withFileTypes: true }).catch(() => []);
  const seen = new Set<string>();

  for (const entry of skillDirs.filter((item) => item.isDirectory())) {
    const skillName = entry.name;
    const skillDir = path.join(skillsDir, skillName);
    const skillFile = path.join(skillDir, "SKILL.md");
    let text: string;
    try {
      text = await fs.readFile(skillFile, "utf8");
    } catch {
      issues.push({ file: skillFile, message: "Falta SKILL.md." });
      continue;
    }
    if (!namePattern.test(skillName)) issues.push({ file: skillFile, message: "Nome da pasta inválido." });
    if (seen.has(skillName)) issues.push({ file: skillFile, message: "Nome de skill duplicado." });
    seen.add(skillName);
    const match = text.match(/^---\s*\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    if (!match) {
      issues.push({ file: skillFile, message: "Frontmatter YAML obrigatório não encontrado." });
      continue;
    }
    const document = YAML.parseDocument(match[1], { uniqueKeys: true });
    if (document.errors.length) {
      issues.push({ file: skillFile, message: document.errors.map((error) => error.message).join("; ") });
      continue;
    }
    const frontmatter = document.toJS() as Record<string, unknown> | null;
    if (!frontmatter || typeof frontmatter !== "object" || Array.isArray(frontmatter)) {
      issues.push({ file: skillFile, message: "O frontmatter deve ser um objecto YAML." });
      continue;
    }
    for (const key of Object.keys(frontmatter)) {
      if (!["name", "description"].includes(key)) issues.push({ file: skillFile, message: `Campo de frontmatter desconhecido: ${key}` });
    }
    if (frontmatter.name !== skillName) issues.push({ file: skillFile, message: "name tem de corresponder à pasta." });
    if (typeof frontmatter.description !== "string" || !frontmatter.description.trim()) {
      issues.push({ file: skillFile, message: "description tem de ser uma string não vazia." });
    } else if (frontmatter.description.length > 1024) {
      issues.push({ file: skillFile, message: "description excede 1024 caracteres." });
    }
    if (text.split(/\r?\n/).length > 180) issues.push({ file: skillFile, message: "SKILL.md excede 180 linhas." });

    const files = await listFiles(skillDir).catch((error: Error) => {
      issues.push({ file: skillDir, message: error.message });
      return [];
    });
    for (const relative of files) {
      const file = path.join(skillDir, ...relative.split("/"));
      const body = await fs.readFile(file, "utf8").catch(() => "");
      for (const pattern of secretPatterns) if (pattern.test(body)) issues.push({ file, message: "Possível segredo detectado." });
      if (file === skillFile) continue;
      for (const link of body.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
        const target = link[1].split("#")[0].trim();
        if (!target || /^[a-z]+:\/\//i.test(target) || target.startsWith("#")) continue;
        const resolved = path.resolve(path.dirname(file), target);
        const relativeToSkill = path.relative(skillDir, resolved);
        if (relativeToSkill.startsWith("..") || path.isAbsolute(relativeToSkill)) {
          issues.push({ file, message: `Ligação relativa sai da pasta da skill: ${target}` });
        } else {
          try {
            await fs.access(resolved);
          } catch {
            issues.push({ file, message: `Ligação relativa quebrada: ${target}` });
          }
        }
      }
    }
  }
  return issues;
}
