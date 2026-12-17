const base = {
  "package.json": '{"scripts":{"test":"node --test"}}',
  "package-lock.json": "{}",
  "AGENTS.md": "Use Node built-ins. Keep changes small.",
  "README.md": "# Atlas API\nRun npm ci to install.\nWe write tests.",
};
export const examples = {
  "atlas-api": base,
  "orbit-web": {
    ...base,
    "README.md": "Run npm install then `npm test`.",
    "AGENTS.md": "Architecture: src/ holds code, test/ holds specs.",
  },
  "relay-worker": { "package.json": "{}", "README.md": "# Relay worker" },
  "broken-app": { ...base, "package.json": "{" },
};
