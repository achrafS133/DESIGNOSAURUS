import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** @type {import("next").NextConfig} */
const nextConfig = {
  outputFileTracingRoot: root,
  serverExternalPackages: ["tsx", "ajv", "ts-morph", "jsdom", "axe-core", "style-dictionary", "apca-w3"]
};

export default nextConfig;
