import type { ForgeConfig } from "@electron-forge/shared-types";
import { MakerZIP } from "@electron-forge/maker-zip";
import { join } from "path";
import { PACKAGER_IGNORE } from "./forge/packager-ignore";

/* eslint-disable-next-line */
const iconPath = join(__dirname, "assets", "icon");

const config: ForgeConfig = {
  packagerConfig: {
    name: "Puck",
    executableName: "puck",
    asar: false,
    prune: true,
    appVersion: "0.0.1",
    appBundleId: "xyz.gsxhnd.puck",
    appCopyright: `Copyright © ${new Date().getFullYear()} Puck contributors`,
    appCategoryType: "public.app-category.developer-tools",
    extendInfo: {
      NSMicrophoneUsageDescription: "",
      NSCameraUsageDescription: "",
    },
    ignore: PACKAGER_IGNORE,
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
