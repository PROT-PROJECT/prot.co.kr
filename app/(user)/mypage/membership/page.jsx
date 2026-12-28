import BackButton from "@/components/app/BackButton";
import UserTabBar from "@/components/user/UserTabBar";
import MembershipInfo from "@/components/user/MembershipInfo";
import AutoConfirmedLessons from "@/components/user/AutoConfirmedLessons";

// 회원앱 회원권 정보. Figma 회원권정보_회원(1:5260), 다크 회원권정보_회원(31:25799) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 잔여 PT 카드와 이용 중인 회원권 카드는 MembershipInfo 가 GET /api/pt-tickets/current, GET /api/memberships/current 로 그린다
// 뒤로가기는 Figma 연결대로 마이(1:5194)로 돌아가고, 기록이 없으면 /mypage 로 간다
// Figma 의 회원권 해지, 회원권 정지 버튼 줄(1:5284)은 투명(opacity 0)으로 숨겨둔 것이라 만들지 않는다 (사용자 지시 11-25, 정해야할것 확정된 것 회원-9)
// Figma 수정본 탭바는 마이가 고른 탭(Bottom Navigation, Selected=마이)이다. 하위 화면이라 고른 마이 탭은 마이로 가는 링크다
export default function Page() {
    return (
        // Figma 본문 영역은 아래 93px 까지지만 탭바 뒤 띠가 120px 이라 띠 높이만큼 비운다
        <div className="pb-[120px]">
            {/* 제목은 Figma 에서 화면 가운데보다 0.5px 왼쪽에 있다 */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[8.33px]">
                <BackButton fallbackHref="/mypage" className="mt-[1.67px]"/>
                <h1 className="relative -left-[0.5px] font-bold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">회원권 정보</h1>
            </header>

            <MembershipInfo/>
            <AutoConfirmedLessons/>

            <UserTabBar selectedTabKey="my"/>
        </div>
    );
}
