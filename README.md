OpenCode Agent Skills

A personal repository for maintaining skills, guidelines, and OpenCode integration in a single version-controlled source. Edit files here; installed copies are managed destinations and should not be edited manually.

Requirements

- Node.js 24 or later
- npm
- OpenCode, required only when using the default destinations

Getting started

"npm ci"
"npm run ai-skills -- validate"
"npm run ai-skills -- list"
"npm run ai-skills -- status"
"npm run ai-skills -- sync --dry-run"

Running "sync" without "--dry-run" writes to the OpenCode destinations. Close OpenCode sessions before synchronising and reopen them afterwards. The CLI never changes "opencode.json"; guidelines are installed in a separate file, and the required "instructions" entry is presented to the user.

Structure

- "skills/": canonical source of the skills.
- "guidelines/": rules selectable by profile.
- "profiles/": version-controlled profile definitions.
- "adapters/": OpenCode-specific paths and integration.
- "scripts/": CLI and synchronisation operations.
- "docs/": architecture, compatibility, and contribution documentation.

Local options ignored by Git are stored in "opencode-skills.local.json"; authorised project profiles are stored in "profiles/project-profiles.json". Do not put confidential data in these version-controlled files.

Commands

"npm run ai-skills -- validate"
"npm run ai-skills -- list"
"npm run ai-skills -- status [--json]"
"npm run ai-skills -- sync [--dry-run] [--profile NAME] [--guidelines] [--mode copy|symlink]"
"npm test"

Common options: "--home PATH" uses a temporary home directory; "--config-dir PATH" explicitly sets the OpenCode configuration directory; "--repo PATH" sets the canonical root. Installation is global by default.

Current version: the CLI supports validation, listing, status, and global synchronisation in copy mode, with "--dry-run", collision and local-change detection, and a manifest stored outside Git. Project synchronisation, "symlink", "uninstall", "rollback", "recover", policy management, and editing "opencode.json" are not yet active. Unsupported operations fail without attempting to bypass safeguards.

State

The state and manifest are stored outside the repository in "<home>/.opencode-skills/state/". A pre-existing folder without a manifest entry is always treated as a collision, even if its contents are identical.

See "docs/compatibility.md" for differences between this implementation and the installed OpenCode documentation.
