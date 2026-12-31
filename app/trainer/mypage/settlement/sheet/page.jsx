import BackButton from "@/components/app/BackButton";
import TrainerSettlementSheet from "@/components/trainer/TrainerSettlementSheet";

export const metadata = {
    title: '정산 확인',
};

// 트레이너앱 정산 확인. Figma 24 회차 복구와 마감·지급 확인의 '내 PT 정산 / 마감 전 확인', '내 PT 정산 / 이의제기'
// 시안의 '기본급과 판매수당 포함' 은 서버에 없어 수업 건수와 빠진 건수를 쓴다
export default function Page() {
    return (
        <div className="pb-[calc(120px+env(safe-area-inset-bottom))]">
            <header className="relative pt-[15px] pl-[19px]">
                <BackButton fallbackHref="/trainer/mypage/settlement"/>
                <h1 className="pointer-events-none absolute top-[12.15px] right-0 left-[2.62px] text-center font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">정산 확인</h1>
            </header>

            <main className="px-[20px]">
                <TrainerSettlementSheet/>
            </main>
        </div>
    );
}
