import type { ForgeConfig } from "@electron-forge/shared-types";
import { MakerZIP } from "@electron-forge/maker-zip";
import { join } from "path";

const iconPath = join(__dirname, "assets", "icon");

const config: ForgeConfig = {
  packagerConfig: {
    name: "Puck",
    executableName: "puck",
    appBundleId: "xyz.gsxhnd.puck",
    asar: false,
    // icon: iconPath,
    appCopyright: `Copyright © ${new Date().getFullYear()} Puck contributors`,
    appCategoryType: "public.app-category.developer-tools",
    extendInfo: {
      NSMicrophoneUsageDescription: "",
      NSCameraUsageDescription: "",
    },
    ignore: /node_modules\/cpu-features/,
  },

  rebuildConfig: {
    // shouldRebuild: (moduleName) => moduleName !== "cpu-features",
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
