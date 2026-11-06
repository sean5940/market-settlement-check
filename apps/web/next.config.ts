import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'export',
  env: {
    GA4_MEASUREMENT_ID: process.env.GA4_MEASUREMENT_ID ?? '',
    PREREGISTER_EMULATOR_HOST: process.env.PREREGISTER_EMULATOR_HOST ?? '',
    SDLC_SITE_URL: process.env.SDLC_SITE_URL ?? '',
  },
}

export default nextConfig
