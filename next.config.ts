import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";

const isStaticExport = process.env.STATIC_EXPORT === "1";
const pythonRawLoader = fileURLToPath(
  new URL("./build/raw-text-loader.cjs", import.meta.url),
);

function normalizeBasePath(value: string | undefined) {
  if (!value || value === "/") return "";

  const withLeadingSlash = value.startsWith("/") ? value : `/${value}`;
  return withLeadingSlash.replace(/\/+$/, "");
}

const basePath = normalizeBasePath(process.env.PAGES_BASE_PATH);

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  ...(isStaticExport
    ? {
        output: "export",
        trailingSlash: true,
        basePath,
        turbopack: {
          rules: {
            "*.py": {
              loaders: [pythonRawLoader],
              as: "*.js",
            },
          },
        },
      }
    : {}),
};

export default nextConfig;
