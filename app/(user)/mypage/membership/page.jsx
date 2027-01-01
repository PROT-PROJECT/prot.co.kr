import BackButton from "@/components/app/BackButton";
import UserTabBar from "@/components/user/UserTabBar";
import MembershipInfo from "@/components/user/MembershipInfo";
import AutoConfirmedLessons from "@/components/user/AutoConfirmedLessons";
import MyPaymentsLink from "@/components/user/MyPaymentsLink";
import MyContracts from "@/components/contract/MyContracts";

// 회원앱 회원권 정보. Figma 회원권정보_회원(1:5260), 다크 회원권정보_회원(31:25799) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 잔여 PT 카드와 이용 중인 회원권 카드는 MembershipInfo 가 GET /api/pt-tickets/current, GET /api/memberships/current 로 그린다
// 뒤로가기는 Figma 연결대로 마이(1:5194)로 돌아가고, 기록이 없으면 /mypage 로 간다
// 시안의 PT 예약 취소 규정 카드는 회원용 API 가 없어 값 없이(-, 비활성) 자리만 둔다. 구매 내역과 계약서 카드는 결제·환불 내역과 계약서(MyContracts, 전자서명)를 잇고 연장은 비활성이다
// Figma 수정본 탭바는 마이가 고른 탭(Bottom Navigation, Selected=마이)이다. 하위 화면이라 고른 마이 탭은 마이로 가는 링크다
const cardClassName = 'rounded-[20px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[22px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';
const rowClassName = 'flex items-center justify-between gap-[12px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';
const titleClassName = 'font-bold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const disabledActionClassName = 'flex-none font-bold text-[color:var(--prot-color-brand-primary)] opacity-40 dark:text-[color:var(--prot-dark-brand-primary)]';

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

            <div className="mt-[24px] px-[20px]">
                <section className={`${cardClassName} py-[18px]`}>
                    <div className={rowClassName}>
                        <h2 className={titleClassName}>PT 예약 취소 규정</h2>
                        <button type="button" disabled className={disabledActionClassName}>전문 보기</button>
                    </div>
                    <p className="mt-[10px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">-</p>
                </section>
                <section className={`${cardClassName} mt-[20px] py-[16px]`}>
                    <div className={rowClassName}>
                        <h2 className={titleClassName}>구매 내역과 계약서</h2>
                        <button type="button" disabled className={disabledActionClassName}>회원권 연장하기</button>
                    </div>
                    <MyPaymentsLink className="mt-[10px] block font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]"/>
                    <MyContracts className="mt-[10px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]"/>
                </section>
            </div>

            <UserTabBar selectedTabKey="my"/>
        </div>
    );
}
