import RootLayout from "@/components/RootLayout";
import { NOINDEX_ROBOTS, SITE_DESCRIPTION, SITE_NAME, TITLE_TEMPLATE } from "@/lib/util/constants";

export const metadata = {
    // 화면이 정한 제목 뒤에 사이트 이름을 붙인다. 트레이너앱, 대표 웹, 관리자 웹은 각 layout 이 자기 이름으로 다시 정한다
    title: { default: SITE_NAME, template: TITLE_TEMPLATE },
    description: SITE_DESCRIPTION,
    // 링크 미리보기(카카오톡, 페이스북)에 나오는 값
    openGraph: { type: 'website', locale: 'ko_KR', siteName: SITE_NAME, title: SITE_NAME, description: SITE_DESCRIPTION },
    // 검색에 내보내는 화면이 없어 운영도 색인하지 않는다 (NOINDEX_ROBOTS). next.config.mjs 의 X-Robots-Tag, app/robots.js 와 같이 막는다
    robots: NOINDEX_ROBOTS,
};

export const viewport = {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    viewportFit: "cover",
    userScalable: false,
    themeColor: "#ffffff",
};

export default function MainLayout({ children }) {
    return <RootLayout>{children}</RootLayout>;
}
