import { fileURLToPath, URL } from "node:url";
import { build } from "vite";
import { buildNpmPackage } from "../../../packages/widget-build/shared-resources/widget-preset/buildNpmPackage.mjs";

// The standalone SSR build skips vite.npm.config.ts and its shared activity alias.
const shared = fileURLToPath(new URL("../../../packages/widget-build/shared-resources", import.meta.url));
await buildNpmPackage(options => build({
  ...options,
  ...(options.configFile === false && { resolve: { alias: { "@reactedge": shared } } }),
}));
