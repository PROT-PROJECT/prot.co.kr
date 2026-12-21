const nextConfig = {
    reactStrictMode: false,
    agentRules: false,
    experimental: {
        agentUpgrade: false,
        staleTimes: {
            dynamic: 30,
        },
    },
    async headers() {
        return [
            {
                source: '/:path*',
                headers: [
                    {key: 'Strict-Transport-Security', value: 'max-age=31536000'},
                    {key: 'X-Frame-Options', value: 'SAMEORIGIN'},
                    {key: 'X-Content-Type-Options', value: 'nosniff'},
                ],
            },
            {
                source: '/:path*',
                headers: [{key: 'X-Robots-Tag', value: 'noindex, nofollow'}],
            },
        ];
    },
};

export default nextConfig;
