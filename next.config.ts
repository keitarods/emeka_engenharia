import type { NextConfig } from 'next';
import { securityHeaders } from './lib/security/headers';
const config: NextConfig = {
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  images: { remotePatterns: process.env.SUPABASE_URL ? [{ protocol: 'https', hostname: new URL(process.env.SUPABASE_URL).hostname, pathname: '/storage/v1/object/public/**' }] : [] },
  async headers() { return securityHeaders(process.env.NODE_ENV === 'development', process.env.SUPABASE_URL); },
};
export default config;
