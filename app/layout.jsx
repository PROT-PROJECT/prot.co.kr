import RootLayout from "@/components/RootLayout";
import { NOINDEX_ROBOTS, SITE_DESCRIPTION, SITE_NAME, TITLE_TEMPLATE } from "@/lib/util/constants";

export const metadata = {
    title: { default: SITE_NAME, template: TITLE_TEMPLATE },
    description: SITE_DESCRIPTION,
    openGraph: { type: 'website', locale: 'ko_KR', siteName: SITE_NAME, title: SITE_NAME, description: SITE_DESCRIPTION },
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
