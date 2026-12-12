import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { guidelineDestination, resolveConfigDir, skillRoot } from "../adapters/opencode.js";

test("resolves OpenCode paths from the supplied home without touching the real profile", () => {
  const home = path.join(os.tmpdir(), "opencode-skills-test-home");
  const configDir = path.join(home, ".config", "opencode");
  assert.equal(resolveConfigDir({ home }), configDir);
  assert.equal(skillRoot({ home }), path.join(configDir, "skills"));
  assert.equal(guidelineDestination(configDir), path.join(configDir, "AGENTS.opencode-skills.md"));
});

test("explicit config directory takes precedence", () => {
  const configDir = path.join(os.tmpdir(), "custom-opencode-config");
  assert.equal(resolveConfigDir({ home: "unused", configDir }), configDir);
  assert.equal(skillRoot({ home: "unused", configDir }), path.join(configDir, "skills"));
});

test("requires explicit config directory when OpenCode environment overrides are present", () => {
  const previous = process.env.OPENCODE_CONFIG_DIR;
  process.env.OPENCODE_CONFIG_DIR = path.join(os.tmpdir(), "opencode-config-override");
  try {
    assert.throws(() => resolveConfigDir({ home: os.tmpdir() }), /--config-dir/);
    assert.equal(resolveConfigDir({ configDir: path.join(os.tmpdir(), "explicit-config") }), path.join(os.tmpdir(), "explicit-config"));
  } finally {
    if (previous === undefined) delete process.env.OPENCODE_CONFIG_DIR;
    else process.env.OPENCODE_CONFIG_DIR = previous;
  }
});

test("project skills use the project-local OpenCode folder", () => {
  const project = path.join(os.tmpdir(), "sample-project");
  assert.equal(skillRoot({ project }), path.join(project, ".opencode", "skills"));
});
