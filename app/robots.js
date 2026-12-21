import { headers } from "next/headers";
import { SITE_URL } from "@/lib/util/constants";

const ALLOWED_BOTS = [
    'Googlebot',
    'Yeti',
    'Daum',
    'Daumoa',
    'KakaoBot',
    'bingbot',
    'kakaotalk-scrap',
    'facebookexternalhit',
];

export default async function robots() {
    const host = (await headers()).get('host') || '';
    const isProduction = host === new URL(SITE_URL).host;

    if (!isProduction) {
        return {
            rules: [{ userAgent: '*', disallow: '/' }],
        };
    }

    return {
        rules: [
            ...ALLOWED_BOTS.map((userAgent) => ({ userAgent, allow: '/' })),
            { userAgent: '*', disallow: '/' },
        ],
    };
}
