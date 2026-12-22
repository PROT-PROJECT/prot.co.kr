import BackButton from "@/components/app/BackButton";
import {Suspense} from "react";
import LessonRoutineSelect from "@/components/trainer/LessonRoutineSelect";
import {headerTitleClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";

// 트레이너앱 수업 루틴 선택. Figma 수업 시작_트레이너(1:13164), 다크(31:27728) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다. 주소의 id 는 회원(CenterUser) id, ?lesson= 은 시작할 수업 id 다
// 루틴 카드는 회원앱 루틴 확인과 같은 Figma 카드(Exercise 9 선택됨, Exercise 19 기본)라 RoutineCard 를 같이 쓴다. 카드를 누르면 그 카드가 선택되고 선택된 카드에만 수업 시작 버튼이 보인다
// 카드 목록과 수업 시작은 루틴, 수업 시작 API 로 LessonRoutineSelect 가 한다
// 이 화면으로 들어오는 Figma 연결은 없다. 회원 상세 수업시작확정의 지금 시작하기가 이 화면으로 온다 (설계 08 프론트 연동 2)
// 이동
//   수업 시작 → 수업 진행 중(1:11577, /trainer/lessons/{id}). Figma 연결은 없고 화면과 경로 표의 경로로 건다
//   뒤로가기는 Figma 연결이 없다. 이전 화면으로 돌아가고, 기록이 없으면 회원 상세로 간다
// 제목 줄 오른쪽 20px 아이콘(1:13355)은 Figma 에서 투명(opacity 0)이라 넣지 않았다

export default async function Page(props) {
    const params = await props.params;
    return (
        // Figma 는 마지막 카드 아래에 64.44px 이 비어 있다
        <div className="pb-[64.44px]">
            {/* 제목은 Figma 에서 화면 가운데보다 1px 오른쪽에 있다 (오른쪽 투명 아이콘 20px 과 뒤로가기 22px 사이 가운데) */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[12px]">
                <BackButton fallbackHref={`/trainer/users/${params.id}`} className="mt-[1px]"/>
                <h1 className={`relative left-[1px] font-semibold ${headerTitleClassName} ${primaryTextClassName}`}>수업 루틴 선택</h1>
            </header>

            {/* Figma 안내 문구는 카드보다 3px 왼쪽(x 17)에 있다 */}
            <div className="px-[17px]">
                <h2 className={`mt-[21px] font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>어떤 루틴으로<br/>시작할까요?</h2>
                <p className="mt-[3px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">사전에 등록한 회원 루틴을 통해 수업을 시작해요</p>
            </div>

            <main className="mt-[20px] px-[20px]">
                {/* 시작할 수업 id 를 주소에서 읽어서 따로 기다린다 */}
                <Suspense fallback={null}>
                    <LessonRoutineSelect centerUserId={params.id}/>
                </Suspense>
            </main>
        </div>
    );
}
