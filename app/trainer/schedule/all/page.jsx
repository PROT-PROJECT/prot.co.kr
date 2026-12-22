import {Suspense} from "react";
import BackButton from "@/components/app/BackButton";
import TrainerTabBar from "@/components/trainer/TrainerTabBar";
import AllScheduleBoard from "@/components/trainer/AllScheduleBoard";

// 트레이너앱 전체 일정. Figma 전체일정(1:9603), 다크(31:29495) 390x844 기준. 전체일정(1:11007)은 같은 화면이다
// 좌표는 상태바(47px) 아래 본문 컨테이너(y 47) 기준이다
// 들어오는 연결: 일정 달력 아이콘(1:9570 → 1:9603), 홈 전체(→ 1:11007). 뒤로가기는 Figma 연결이 없어 돌아갈 기록이 없으면 일정으로 간다
// 날짜 줄, 전체/예정/완료 칩과 일정 목록은 AllScheduleBoard 가 그린다
export default function Page() {
    return (
        // Figma 본문 영역이 탭바 쪽 아래 128px 위에서 끝나서, 끝까지 스크롤했을 때 마지막 행이 같은 자리에 오게 비운다
        // 바탕색, 글자색, 화면 높이는 레이아웃이 정한다
        <div className="pb-[128px]">
            {/* 뒤로가기는 Figma 24px 아이콘 자리(x 18, y 14) 가운데에 22px 공용 버튼 가운데를 맞춘다. 제목은 화면 가운데보다 1.32px 오른쪽에 있다 */}
            <header className="relative pt-[15px] pl-[19px]">
                <BackButton fallbackHref="/trainer/schedule"/>
                <h1 className="pointer-events-none absolute top-[12.14px] right-0 left-[2.64px] text-center font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">전체 일정</h1>
            </header>

            {/* 날짜, 칩 주소(?date=, ?status=)를 읽는 부분만 따로 기다린다. 정적 렌더에서 화면 전체가 클라이언트 렌더로 넘어가지 않게 한다 */}
            <Suspense fallback={null}>
                <AllScheduleBoard/>
            </Suspense>

            <TrainerTabBar selectedTabKey="schedule"/>
        </div>
    );
}
