import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import {
  validateEffectPackageVersions,
  validateEffect4WorkspaceContract,
} from "./lib/effect-version-contract.mjs";

const workspaceRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);
const read = relativePath =>
  readFileSync(path.join(workspaceRoot, relativePath), "utf8");
const contract = JSON.parse(read("config/effect-baseline.json"));
const failures = [];

if (Object.keys(contract.acceptedEffectDependencies ?? {}).length === 0) {
  failures.push(
    "config/effect-baseline.json must list acceptedEffectDependencies"
  );
}

const workspaceConfig = read("pnpm-workspace.yaml");
if (!workspaceConfig.includes(`effect: "${contract.peerRange}"`)) {
  failures.push("pnpm-workspace.yaml does not match the Effect peer contract");
}

const rootPackage = JSON.parse(read("package.json"));
if (
  rootPackage.devDependencies["@effect/language-service"] !==
  contract.languageServiceVersion
) {
  failures.push(
    "package.json does not exactly pin the contracted Effect language service"
  );
}

const lockfile = read("pnpm-lock.yaml");
const resolvedEffectVersions = new Set(
  Array.from(lockfile.matchAll(/^  effect@([^:]+):$/gm), match => match[1])
);
if (
  resolvedEffectVersions.size !== 1 ||
  !resolvedEffectVersions.has(contract.runtimeVersion)
) {
  failures.push(
    `pnpm-lock.yaml resolves unexpected Effect versions: ${Array.from(resolvedEffectVersions).join(", ")}`
  );
}
if (
  !lockfile.includes(
    `  '@effect/language-service@${contract.languageServiceVersion}':`
  )
) {
  failures.push(
    "pnpm-lock.yaml does not resolve the contracted language service"
  );
}

failures.push(
  ...validateEffectPackageVersions({
    workspaceRoot,
    runtimeVersion: contract.runtimeVersion,
    acceptedEffectDependencies: contract.acceptedEffectDependencies ?? {},
  })
);

failures.push(
  ...validateEffect4WorkspaceContract({
    contract,
    manifests: {
      cli: JSON.parse(read("packages/cli/package.json")),
      gen: JSON.parse(read("packages/gen/package.json")),
      effect: JSON.parse(read("packages/effect/package.json")),
      hono: JSON.parse(read("packages/hono/package.json")),
      core: JSON.parse(read("packages/core/package.json")),
    },
  })
);

if (failures.length > 0) {
  process.stderr.write(`${failures.join("\n")}\n`);
  process.exit(1);
}

process.stdout.write(
  `Effect version contract verified: runtime ${contract.runtimeVersion}, peer ${contract.peerRange}\n`
);
