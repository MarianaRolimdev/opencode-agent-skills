import assert from "node:assert/strict";
import test from "node:test";
import { resolveProfile } from "../scripts/config.js";

test("resolves the default profile", async () => {
  const profile = await resolveProfile(process.cwd(), "default");
  assert.deepEqual(profile.skills, ["grill-me", "handoff", "wait-what"]);
  assert.ok(profile.guidelines.includes("guidelines/security.md"));
});
