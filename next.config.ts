import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    output: "standalone",
    /** env: {
      API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9000',
    },
    async rewrites() {
        return [
            {
                source: '/:path((?!api|_next|favicon.ico|.*\\..*).*)',
                destination: 'http://localhost:10000/:path*',
            },
        ];
    }, */
};

export default nextConfig;