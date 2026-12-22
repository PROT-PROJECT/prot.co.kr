import BackButton from "@/components/app/BackButton";
import TrainerSettlement from "@/components/trainer/TrainerSettlement";

// 트레이너앱 이번달 PT 현황. Figma 이번달 PT · 결제·정산 현황(1:8810), 다크(31:31366) 390x844 기준
// 좌표는 상태바(47px) 아래 본문 컨테이너(y 47) 기준이다
// 들어오는 연결: 마이(1:8441)의 이번달 PT 현황 행. 홈의 이번달 요약 카드도 이 화면으로 온다 (퍼블리싱 결정 트레이너앱.md)
// 뒤로가기는 Figma 연결이 없어 돌아갈 기록이 없으면 마이로 간다
// 요약 카드와 결제 내역은 TrainerSettlement 가 정산, 결제 API 로 그린다

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function Page() {
    return (
        // Figma 는 결제 내역이 짧아 아래가 비어 있다. 탭바, 고정 버튼이 없는 화면이라 끝까지 스크롤했을 때 마지막 행 아래 24px 만 비운다
        <div className="pb-[24px]">
            {/* 뒤로가기는 Figma 24px 아이콘 자리(x 18, y 14.01) 가운데에 22px 공용 버튼 가운데를 맞춘다. 제목은 화면 가운데보다 1.87px 오른쪽에 있다 */}
            <header className="relative pt-[15.01px] pl-[19px]">
                <BackButton fallbackHref="/trainer/mypage"/>
                <h1 className={`pointer-events-none absolute top-[12.14px] right-0 left-[3.74px] text-center font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>이번달 PT 현황</h1>
            </header>

            <main className="mr-[20px] ml-[20.01px]">
                <TrainerSettlement/>
            </main>
        </div>
    );
}
