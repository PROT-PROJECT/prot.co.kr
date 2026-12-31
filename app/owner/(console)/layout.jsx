import AppRealtimeMessages from "@/components/app/AppRealtimeMessages";
import OwnerBillingBanner from "@/components/owner/OwnerBillingBanner";
import OwnerGuideProvider from "@/components/owner/OwnerGuideProvider";
import OwnerSideNav from "@/components/owner/OwnerSideNav";
import OwnerTermsNotice from "@/components/owner/OwnerTermsNotice";
import OwnerTopBar from "@/components/owner/OwnerTopBar";
import OwnerUsageGuard from "@/components/owner/OwnerUsageGuard";
import OwnerUserSync from "@/components/owner/OwnerUserSync";

// 대표 웹에서 왼쪽 메뉴와 머리줄이 있는 화면들의 틀 (로그인, 센터 가입은 이 틀 밖)
// Figma 는 메뉴와 머리줄을 고정하고 본문만 안쪽 스크롤로 그렸다. 웹에서는 문서 스크롤로 두고 메뉴와 머리줄을 sticky 로 고정한다
// 열 때 저장된 대표 내 정보를 서버 값으로 맞춘다 (OwnerUserSync. 맞춘 뒤부터 대표 API 가 이 탭이 보는 지점으로 일한다)
// 로그인한 동안 웹소켓으로 새 메시지 알림을 받아 열어 둔 대화 패널을 다시 받는다 (AppRealtimeMessages, 회원앱, 트레이너앱과 같다)
// 시작 가이드 코치마크는 화면을 옮기며 이어지도록 이 틀에서 띄운다 (OwnerGuideProvider)
// 이용요금(센터가 프로티에 내는 월 이용료, 고객 답 12-14)이 결제되지 않았거나 해지를 신청한 센터는 머리줄 아래에 안내 배너를 두고(OwnerBillingBanner),
//   이용할 수 없는 센터는 요금 결제 화면으로 보낸다 (OwnerUsageGuard). 그 센터는 왼쪽 메뉴에 헬스장 바꾸기와 로그아웃만 남는다
// 태블릿 폭에서 표의 이름, 금액 카드가 잘리지 않게 본문 최소 폭을 두고 넘치면 가로로 스크롤한다 (시안은 1440 폭만 있다)
// 본문 자리(main)는 OwnerUsageGuard 가 그린다. 화면을 열고 센터 정보를 처음 받는 동안 main 을 투명하게 둬서 본문을 가린다
export default function OwnerConsoleLayout({children}) {
    return (
        <OwnerUserSync>
            <OwnerGuideProvider>
                <div className="flex min-h-screen">
                    <OwnerSideNav/>
                    <div className="flex min-w-[880px] flex-1 flex-col">
                        <OwnerTopBar/>
                        <OwnerBillingBanner/>
                        <OwnerUsageGuard>{children}</OwnerUsageGuard>
                    </div>
                </div>
                <AppRealtimeMessages guard="owner"/>
                <OwnerTermsNotice/>
            </OwnerGuideProvider>
        </OwnerUserSync>
    );
}
