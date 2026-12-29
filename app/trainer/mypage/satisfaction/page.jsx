import BackButton from "@/components/app/BackButton";
import TrainerSatisfactionSummary from "@/components/trainer/TrainerSatisfactionSummary";

// 트레이너앱 회원 만족도. Figma 회원 만족도 · 트레이너(1:8729), 다크(31:31285) 390x844 기준 (리뷰관리 프레임이 이 화면으로 바뀌었다, Figma 수정본 11-27)
// 좌표는 상태바(47px) 아래 본문 컨테이너(y 47) 기준이다
// 들어오는 연결: 마이(1:8441)의 회원 만족도 행, 수업 만족도 푸시(1:10839, 알림 주소 /trainer/mypage/satisfaction). 뒤로가기는 Figma 연결이 없어 돌아갈 기록이 없으면 마이로 간다
// 만족한 회원 카드와 집계 안내는 TrainerSatisfactionSummary 가 회원 만족도 API 로 그린다
export default function Page() {
    return (
        // 다크 시안은 화면 바탕이 레이아웃 바탕(#141414)이 아니라 #1c1c1c 라서 이 화면만 바탕을 덮는다. 레이아웃이 비운 위 안전 영역(상태바 자리)과 아래 안전 영역(홈 인디케이터 자리)까지 덮는다
        <div className="-mt-[env(safe-area-inset-top)] -mb-[env(safe-area-inset-bottom)] min-h-screen pt-[env(safe-area-inset-top)] pb-[calc(24px+env(safe-area-inset-bottom))] dark:bg-[var(--prot-dark-background-secondary)]">
            <div aria-hidden="true" className="sticky top-[var(--vv-top,0px)] z-[16] -mt-[env(safe-area-inset-top)] h-[env(safe-area-inset-top)] bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-secondary)]"/>
            {/* 뒤로가기는 Figma 24px 아이콘 자리(x 18, y 14) 가운데에 22px 공용 버튼 가운데를 맞춘다. 제목은 화면 가운데에 있다 */}
            <header className="relative pt-[15px] pl-[19px]">
                <BackButton fallbackHref="/trainer/mypage"/>
                <h1 className="pointer-events-none absolute inset-x-0 top-[12.15px] text-center font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">회원 만족도</h1>
            </header>

            <main>
                <TrainerSatisfactionSummary/>
            </main>
        </div>
    );
}
