/**
 * electron-packager `ignore` patterns (paths are app-root-relative, e.g. `/src/...`).
 * @see https://github.com/electron/packager/blob/main/docs/api.md#ignore
 */

/** Repo files not needed in the packaged app (sources are pre-built into dist/). */
export const ROOT_IGNORE: RegExp[] = [
  /^\/src\//,
  /^\/dist\/.*\.map$/,
  /^\/out\//,
  /^\/\.git/,
  /^\/\.github\//,
  /^\/\.gitattributes$/,
  /^\/\.gitignore$/,
  /^\/\.agents\//,
  /^\/\.cursor\//,
  /^\/\.dependabot\.yml$/,
  /^\/docs\//,
  /^\/extensions\//,
  /^\/vite\//,
  /^\/vite\.\w+\.config\.ts$/,
  /^\/tsconfig\.\w+\.json$/,
  /^\/tsconfig\.json$/,
  /^\/forge\.config\.ts$/,
  /^\/forge\/packager-ignore\.ts$/,
  /^\/README\.md$/,
  /^\/LICENSE$/,
  /^\/AGENTS\.md$/,
  /^\/components\.json$/,
  /^\/package-lock\.json$/,
  /^\/\.env.*$/,
];

/**
 * Strip non-runtime files from production node_modules (after `prune: true`).
 * Only ssh2 + node-pty (+ transitive deps) should remain in dependencies.
 */
export const NODE_MODULES_IGNORE: RegExp[] = [
  /^\/node_modules\/\.cache\//,
  /^\/node_modules\/.*\/\.bin\//,
  /^\/node_modules\/.*\/\.github\//,
  /^\/node_modules\/.*\/\.vscode\//,
  /^\/node_modules\/.*\/\.idea\//,
  /^\/node_modules\/.*\/(test|tests|__tests__|__mocks__|spec|specs)\//,
  /^\/node_modules\/.*\/(coverage|\.nyc_output)\//,
  /^\/node_modules\/.*\/(docs?|doc|examples?|example|demos?|demo|benchmark|samples?)\//,
  /^\/node_modules\/.*\/\.eslintrc/,
  /^\/node_modules\/.*\/\.prettierrc/,
  /^\/node_modules\/.*\/tsconfig.*\.json$/,
  /^\/node_modules\/.*\.(map|ts|tsx|mts|cts)$/i,
  /^\/node_modules\/.*\/(CHANGELOG|HISTORY)(\.|$)/i,
  /^\/node_modules\/.*\/README(\.|$)/i,
];

export const PACKAGER_IGNORE: RegExp[] = [
  ...ROOT_IGNORE,
  ...NODE_MODULES_IGNORE,
];
