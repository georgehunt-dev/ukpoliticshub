import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* No "X-Powered-By: Next.js" on fresh responses: it tells a scanner what
     to probe for and a reader nothing. SEO audits flag it (11 Dec 2026). */
  poweredByHeader: false,
};

export default nextConfig;
