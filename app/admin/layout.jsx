import "@/public/css/tailwind.css";
import "@/public/css/prot-tokens.css";
import QueryProvider from "@/components/QueryProvider";
import DialogHost from "@/components/app/DialogHost";

// 제목을 글자로만 두면 루트 layout 의 틀(%s - PROT)이 붙어서 absolute 로 둔다
const ADMIN_WEB_NAME = 'PROT 관리자';
export const metadata = {
    title: {absolute: ADMIN_WEB_NAME, template: `%s - ${ADMIN_WEB_NAME}`},
    description: ADMIN_WEB_NAME,
    openGraph: {
        title: ADMIN_WEB_NAME,
        description: ADMIN_WEB_NAME,
    },
};

// 다크 모드에서 스크롤바와 브라우저 바탕도 어둡게 그리도록 브라우저에 밝은, 어두운 화면을 모두 지원한다고 알린다 (대표 웹과 같다)
export const viewport = {
    colorScheme: 'light dark',
};

// 관리자 웹. Figma 시안이 없어 고객이 고른 시안 A 대로 대표 웹(PROT Admin)과 같은 색, 글꼴, 카드, 표, 버튼 모양을 쓴다. 기본값 초기화는 Tailwind preflight 가 한다
// 관리자는 항상 최신 데이터 기준으로 운영해서 공용 30초 캐시 대신 staleTime 0 이다
// 본사 다크 시안은 강조색, 강조 바탕, 표 머리줄과 안내 상자 색이 공용 토큰과 달라 여기서만 바꾼다
// 알림, 확인은 브라우저 alert, confirm 대신 공용 모달로 띄운다 (DialogHost, lib/util/dialog). 모달 폭은 회원앱 시안 폭(390)에서 양옆 24px 을 뺀 342px 로 둔다 (--app-max-width)
export default function AdminLayout({children}) {
    return (
        <QueryProvider staleTime={0}>
            <div className="min-h-screen bg-[var(--prot-color-supporting-fcfcfc)] font-['Pretendard',sans-serif] break-keep wrap-anywhere text-[color:var(--prot-color-text-primary)] [--app-max-width:390px] [--prot-dark-admin-fill:#2c2c2c] [--prot-dark-brand-primary:#e25141] [--prot-dark-brand-tint:#3d2a28] [--prot-dark-text-secondary:#d4d4d4] dark:bg-[var(--prot-dark-background-main)] dark:text-[color:var(--prot-dark-text-primary)]">
                {children}
                <DialogHost/>
            </div>
        </QueryProvider>
    );
}
