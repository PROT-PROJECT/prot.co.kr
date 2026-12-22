/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: false,
    // next dev 가 AGENTS.md 에 Next.js 안내 블록을 만들지 않게 한다. Next 16 문서는 node_modules/next/dist/docs 에 있다
    agentRules: false,
    experimental: {
        agentUpgrade: false,
        // 30초 안에 다시 연 동적 화면(서버에서 그리는 회원앱 홈 등)은 서버 렌더를 다시 받지 않고 바로 보여준다 (Next 14 와 같다)
        // Next 15 부터 기본값이 0 이라, 하단 탭바로 홈에 갈 때마다 홈이 서버에서 API 3개를 다시 기다렸다
        staleTimes: {
            dynamic: 30,
        },
    },
    // 모든 응답에 붙이는 보안 헤더
    // 다른 사이트가 이 사이트 화면을 iframe 으로 끼워 넣어 쓰는 프로젝트는 X-Frame-Options 를 빼거나 조정한다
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
            // 회원앱, 트레이너앱, 대표 웹, 관리자 웹 모두 검색엔진에 내보내지 않아서 운영을 포함한 모든 응답(화면, 이미지, 파일)에 색인 금지 헤더를 붙인다 (사용자 지시 12-11, app/robots.js)
            {
                source: '/:path*',
                headers: [{key: 'X-Robots-Tag', value: 'noindex, nofollow'}],
            },
        ];
    },
};

export default nextConfig;
