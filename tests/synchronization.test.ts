import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { sync } from "../scripts/sync.js";
import type { CliOptions } from "../scripts/types.js";
import { hashDirectory } from "../scripts/files.js";

const repo = process.cwd();

function options(home: string, dryRun = false): CliOptions {
  return {
    repo,
    home,
    mode: "copy",
    dryRun,
    guidelines: false,
    json: false,
  };
}

test("dry run does not create target or state files", async () => {
  const home = await fs.mkdtemp(path.join(os.tmpdir(), "opencode-skills-sync-"));
  try {
    await sync(options(home, true));
    await assert.rejects(fs.access(path.join(home, ".config", "opencode", "skills")));
    await assert.rejects(fs.access(path.join(home, ".opencode-skills", "state")));
  } finally {
    await fs.rm(home, { recursive: true, force: true });
  }
});

test("unmanaged matching destination is a collision", async () => {
  const home = await fs.mkdtemp(path.join(os.tmpdir(), "opencode-skills-collision-"));
  try {
    const destination = path.join(home, ".config", "opencode", "skills", "grill-me");
    await fs.mkdir(destination, { recursive: true });
    await fs.writeFile(path.join(destination, "SKILL.md"), "handwritten");
    await assert.rejects(sync(options(home)), /Colisão/);
    assert.equal(await fs.readFile(path.join(destination, "SKILL.md"), "utf8"), "handwritten");
  } finally {
    await fs.rm(home, { recursive: true, force: true });
  }
});

test("locally edited managed destination is rejected", async () => {
  const home = await fs.mkdtemp(path.join(os.tmpdir(), "opencode-skills-edited-"));
  try {
    const source = path.join(repo, "skills", "grill-me");
    const destination = path.join(home, ".config", "opencode", "skills", "grill-me");
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.cp(source, destination, { recursive: true });
    const manifestPath = path.join(home, ".opencode-skills", "state", "manifest.json");
    await fs.mkdir(path.dirname(manifestPath), { recursive: true });
    await fs.writeFile(manifestPath, JSON.stringify({
      version: 1,
      entries: {
        "global:grill-me": {
          source: "skills/grill-me", scope: "global", profile: "default", revision: null, transactionId: "test",
          destination, mode: "copy", hash: await hashDirectory(destination),
        },
      },
    }));
    await fs.writeFile(path.join(destination, "local.txt"), "local change");
    await assert.rejects(sync(options(home)), /Alteração local detectada/);
  } finally {
    await fs.rm(home, { recursive: true, force: true });
  }
});
