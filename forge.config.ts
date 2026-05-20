import type { ForgeConfig } from "@electron-forge/shared-types";
import { MakerZIP } from "@electron-forge/maker-zip";
import { join } from "path";

const iconPath = join(__dirname, "assets", "icon");

const config: ForgeConfig = {
  packagerConfig: {
    name: "Puck",
    executableName: "puck",
    asar: false,
    prune: true,
    appVersion: "v0.0.1-phase-260520",
    appBundleId: "xyz.gsxhnd.puck",
    appCopyright: `Copyright © ${new Date().getFullYear()} Puck contributors`,
    appCategoryType: "public.app-category.developer-tools",
    extendInfo: {
      NSMicrophoneUsageDescription: "",
      NSCameraUsageDescription: "",
    },
    ignore: [
      /^\/src\//,
      /^\/\.gitignore$/,
      /^\/\.github\//,
      /^\/\.gitattributes$/,
      /^\/\.agents\//,
      /^\/docs\//,
      /^\/extensions\//,
      /^\/vite\//,
      /^\/vite\.\w+\.config\.ts$/,
      /^\/tsconfig\.\w+\.json$/,
      /^\/tsconfig\.json$/,
      /^\/forge\.config\.ts$/,
      /^\/README\.md$/,
      /^\/LICENSE$/,
      /^\/AGENTS\.md$/,
      /^\/components\.json$/,
      /^\/package-lock\.json$/,
      /^\/\.env.*$/,
    ],
  },

  rebuildConfig: {
    onlyModules: ["node-pty", "ssh2"],
  },

  makers: [new MakerZIP({}, ["darwin", "linux", "win32"])],

  publishers: [
    {
      name: "@electron-forge/publisher-github",
      config: {
        repository: {
          owner: "gsxhnd",
          name: "Puck",
        },
        prerelease: false,
        draft: true,
      },
    },
  ],

  plugins: [],
};

export default config;
