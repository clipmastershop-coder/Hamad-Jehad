// Files ending in .server.ts(x) need a running server (booking API, owner list).
// The static preview build leaves them out and is exported as plain files.
const preview = process.env.PREVIEW === "1";

/** @type {import('next').NextConfig} */
module.exports = {
  output: preview ? "export" : undefined,
  pageExtensions: preview ? ["tsx", "ts"] : ["server.tsx", "server.ts", "tsx", "ts"],
  env: { NEXT_PUBLIC_PREVIEW: preview ? "1" : "" },
  poweredByHeader: false,
  experimental: { serverComponentsExternalPackages: ["better-sqlite3"] },
  async headers() {
    return preview
      ? []
      : [{ source: "/images/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] }];
  },
};
