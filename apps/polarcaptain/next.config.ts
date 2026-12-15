// import type { NextConfig } from 'next';

// const nextConfig: NextConfig = { transpilePackages: ['@universe/ui', '@universe/utils'] };
// export default nextConfig;
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  transpilePackages: ['@universe/ui', '@universe/utils'],
};

export default nextConfig;
