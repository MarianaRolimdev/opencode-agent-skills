import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { validateRepository } from "../scripts/validate.js";

test("validates the canonical skills without issues", async () => {
  const repo = path.resolve(".");
  assert.deepEqual(await validateRepository(repo), []);
});

test("rejects unknown frontmatter fields", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "skills-validation-"));
  try {
    const dir = path.join(root, "skills", "sample");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, "SKILL.md"), "---\nname: sample\ndescription: test\nextra: true\n---\n");
    const issues = await validateRepository(root);
    assert.ok(issues.some((issue) => issue.message.includes("Campo de frontmatter desconhecido")));
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});
