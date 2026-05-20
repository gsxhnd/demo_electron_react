/**
 * electron-packager `ignore` patterns (paths are app-root-relative, e.g. `/src/...`).
 * Directory rules use `($|/)` so the folder itself is ignored, not only its children
 * (a trailing `/` alone leaves empty directories in the bundle).
 * @see https://github.com/electron/packager/blob/main/docs/api.md#ignore
 */

/** Repo files not needed in the packaged app (sources are pre-built into dist/). */
export const ROOT_IGNORE: RegExp[] = [
  /^\/src($|\/)/,
  /^\/dist\/.*\.map$/,
  /^\/out($|\/)/,
  /^\/\.git/,
  /^\/\.github($|\/)/,
  /^\/\.gitattributes$/,
  /^\/\.gitignore$/,
  /^\/\.agents($|\/)/,
  /^\/\.cursor($|\/)/,
  /^\/\.dependabot\.yml$/,
  /^\/docs($|\/)/,
  /^\/extensions($|\/)/,
  /^\/vite($|\/)/,
  /^\/vite\.\w+\.config\.ts$/,
  /^\/tsconfig\.\w+\.json$/,
  /^\/tsconfig\.json$/,
  /^\/forge($|\/)/,
  /^\/forge\.config\.ts$/,
  /^\/README\.md$/,
  /^\/LICENSE$/,
  /^\/AGENTS\.md$/,
  /^\/components\.json$/,
  /^\/package-lock\.json$/,
  /^\/\.env.*$/,
];

/** Directory names inside packages that are never needed at runtime. */
const NODE_MODULES_DIR_NAMES =
  "test|tests|__tests__|__mocks__|spec|specs|scripts|tools|typings|fixtures|website|man|tap-snapshots|bench|perf|obj\\.target|\\.deps";

/**
 * Strip non-runtime files from production node_modules (after `prune: true`).
 * Only ssh2 + node-pty (+ transitive deps) should remain in dependencies.
 */
export const NODE_MODULES_IGNORE: RegExp[] = [
  /^\/node_modules\/@types($|\/)/,
  /^\/node_modules\/\.cache($|\/)/,
  /^\/node_modules\/.*\/\.bin($|\/)/,
  /^\/node_modules\/.*\/\.github($|\/)/,
  /^\/node_modules\/.*\/\.vscode($|\/)/,
  /^\/node_modules\/.*\/\.idea($|\/)/,
  new RegExp(`^/node_modules/.*/(${NODE_MODULES_DIR_NAMES})($|/)`),
  /^\/node_modules\/.*\/(coverage|\.nyc_output)($|\/)/,
  /^\/node_modules\/.*\/(docs?|doc|examples?|example|demos?|demo|benchmark|samples?)($|\/)/,
  /^\/node_modules\/.*\/src($|\/)/,
  /^\/node_modules\/.*\/\.eslintrc/,
  /^\/node_modules\/.*\/\.eslintignore$/,
  /^\/node_modules\/.*\/\.prettierrc/,
  /^\/node_modules\/.*\/\.editorconfig$/,
  /^\/node_modules\/.*\/binding\.gyp$/,
  /^\/node_modules\/.*\/install\.js$/,
  /^\/node_modules\/.*\/tsconfig.*\.json$/,
  /^\/node_modules\/.*\.(map|ts|tsx|mts|cts)$/i,
  /^\/node_modules\/.*\.md$/i,
  /^\/node_modules\/.*\/(CHANGELOG|HISTORY)(\.|$)/i,
  /^\/node_modules\/.*\/README(\.|$)/i,
];

export const PACKAGER_IGNORE: RegExp[] = [
  ...ROOT_IGNORE,
  ...NODE_MODULES_IGNORE,
];
