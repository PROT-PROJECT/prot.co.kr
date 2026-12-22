import { headers } from "next/headers";
import { SITE_URL } from "@/lib/util/constants";

// 회원앱, 트레이너앱, 대표 웹, 관리자 웹 모두 검색엔진에 내보내지 않는다 (사용자 지시 12-11)
// 그래서 모든 화면에 noindex(app/layout.jsx 의 meta robots, next.config.mjs 의 X-Robots-Tag)를 두고, 운영에서는 검색 봇이 모든 주소에 들어와 그 noindex 를 읽게 한다
// robots.txt 로 막으면 봇이 noindex 를 읽지 못해서, 다른 사이트에 링크된 주소가 내용 없이 검색 결과에 남을 수 있다 (Google 검색 센터의 noindex 안내)
// 로그인이 필요한 화면도 막지 않는다. 봇은 로그인하지 않아서 proxy.js 가 noindex 인 로그인 화면으로 보낸다

// 운영 robots.txt 에 이름을 적어 들이는 봇. 여기 없는 봇은 전부 금지한다
const ALLOWED_BOTS = [
    // 검색엔진: 구글, 네이버, 다음(카카오), 빙. 화면의 noindex 를 읽고 검색 결과에서 뺀다
    'Googlebot',
    'Yeti',
    'Daum',
    'Daumoa',
    'KakaoBot',
    'bingbot',
    // 링크 미리보기: 카카오톡 공유, 페이스북과 인스타그램 공유
    'kakaotalk-scrap',
    'facebookexternalhit',
];
// AI 검색과 답변 봇(OAI-SearchBot, PerplexityBot, Claude-SearchBot 등)은 화면 내용을 답에 쓸 수 있어 들이지 않는다 (noindex 를 따르는지 확인하지 않았다)

export default async function robots() {
    // 운영 주소로 들어온 요청에만 봇을 들인다. 개발서버와 로컬은 전부 막는다
    const host = (await headers()).get('host') || '';
    const isProduction = host === new URL(SITE_URL).host;

    if (!isProduction) {
        return {
            rules: [{ userAgent: '*', disallow: '/' }],
        };
    }

    // 검색에 올릴 화면이 없어 sitemap 은 두지 않는다
    return {
        rules: [
            // userAgent 에 배열을 주면 한 묶음으로 나온다. 묶음을 읽는지 확인하지 못한 봇(네이버, 다음)이 있어 봇마다 따로 낸다
            ...ALLOWED_BOTS.map((userAgent) => ({ userAgent, allow: '/' })),
            { userAgent: '*', disallow: '/' },
        ],
    };
}
