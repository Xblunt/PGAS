import type { NextConfig } from "next";

// baseURL axios = "/api" -> сюда; префикс /api срезается (:path*)
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:10000";

const nextConfig: NextConfig = {
    output: "standalone",
    compiler: {
        styledComponents: true,
    },
    async rewrites() {
        return [
            {
                source: "/api/:path*",
                destination: `${BACKEND_URL}/:path*`,
            },
        ];
    },
};

export default nextConfig;