import "@/public/css/tailwind.css";
import "@/public/css/prot-tokens.css";
import QueryProvider from "@/components/QueryProvider";
import DialogHost from "@/components/app/DialogHost";
import OwnerModalLayer from "@/components/owner/OwnerModalLayer";

// 다크 모드에서 스크롤바와 브라우저 바탕도 어둡게 그리도록 브라우저에 밝은, 어두운 화면을 모두 지원한다고 알린다
export const viewport = {
    colorScheme: 'light dark',
};

// 탭 제목은 대표 웹 이름이고, 화면마다 정한 제목 뒤에 이 이름을 붙인다 (예: 회원 관리 - PROT Admin)
// default 로 두면 루트 layout 의 틀(%s - PROT)이 붙어서 absolute 로 둔다
const OWNER_WEB_NAME = 'PROT Admin';
export const metadata = {
    title: {absolute: OWNER_WEB_NAME, template: `%s - ${OWNER_WEB_NAME}`},
};

// 대표 웹(PROT Admin). 센터 대표가 쓰는 PC 관리자 웹이라 앱 화면과 달리 최대 폭을 두지 않는다
// 관리자 웹(/admin)과 겹치지 않게 /owner 아래에 둔다. 기본값 초기화는 Tailwind preflight 가 한다
// 운영 화면이라 관리자와 같이 공용 30초 캐시 대신 staleTime 0 으로 늘 최신 데이터를 받는다
// 알림, 확인은 브라우저 alert, confirm 대신 공용 모달로 띄운다 (DialogHost, lib/util/dialog). 없으면 showAlert 가 브라우저 alert 로 뜬다
//   모달 폭은 관리자 웹과 같이 회원앱 시안 폭(390)에서 양옆 24px 을 뺀 342px 로 둔다. 대표 웹의 다른 모달(CenterModal)은 폭을 따로 정해서 폭 값은 DialogHost 에만 준다
export default function OwnerLayout({children}) {
    return (
        <QueryProvider staleTime={0}>
            <div className="min-h-screen bg-[var(--prot-color-supporting-fcfcfc)] font-['Pretendard',sans-serif] break-keep wrap-anywhere text-[color:var(--prot-color-text-primary)] dark:bg-[var(--prot-dark-background-main)] dark:text-[color:var(--prot-dark-text-primary)]">
                {children}
                {/* 왼쪽 메뉴가 띄우는 모달 자리. 공용 알림보다 앞이라 그 모달에서 뜬 알림이 모달 위에 보인다 */}
                <OwnerModalLayer/>
                <div className="[--app-max-width:390px]">
                    <DialogHost/>
                </div>
            </div>
        </QueryProvider>
    );
}
