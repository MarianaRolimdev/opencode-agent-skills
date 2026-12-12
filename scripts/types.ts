export type Profile = {
  skills: string[];
  guidelines: string[];
  extends?: string;
};

export type ManifestEntry = {
  source: string;
  scope: "global";
  profile: string;
  revision: string | null;
  transactionId: string;
  destination: string;
  mode: "copy" | "symlink";
  hash: string;
};

export type Manifest = {
  version: 1;
  entries: Record<string, ManifestEntry>;
  previous?: Record<string, ManifestEntry>;
};

export type CliOptions = {
  repo: string;
  home: string;
  configDir?: string;
  project?: string;
  profile?: string;
  mode: "copy" | "symlink";
  dryRun: boolean;
  guidelines: boolean;
  json: boolean;
};
