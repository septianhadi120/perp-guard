import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // @velocity-exchange/sdk pulls native modules (yellowstone-grpc napi,
  // helius-laserstream) that Turbopack cannot bundle — keep it external
  // and require it at runtime in the Node.js route handler instead.
  serverExternalPackages: ['@velocity-exchange/sdk', '@solana/web3.js'],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
