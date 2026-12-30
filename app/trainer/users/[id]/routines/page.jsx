import Link from "next/link";
import BackButton from "@/components/app/BackButton";
import TrainerTabBar from "@/components/trainer/TrainerTabBar";
import TrainerUserRoutines from "@/components/trainer/TrainerUserRoutines";
import UserJournalTitle from "@/components/trainer/UserJournalTitle";
import FloatingAddIcon from "@/components/trainer/FloatingAddIcon";
import {floatingButtonBarClassName, floatingButtonClassName} from "@/components/trainer/trainerClassNames";

// 트레이너앱 회원 루틴(회원 일지 목록). Figma 회원루틴_트레이너(1:12432), 다크(31:28335) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다. 주소의 id 는 회원(CenterUser) id 다
// 루틴 카드는 회원앱 루틴 확인, 수업 루틴 선택과 같은 Figma 카드(Exercise 9 선택됨, Exercise 19 기본)라 RoutineCard 를 같이 쓴다. 카드를 누르면 그 카드가 선택되고 선택된 카드에만 수정하기 버튼이 보인다
// 제목의 회원 이름과 카드 목록은 회원 상세, 루틴 API 로 UserJournalTitle, TrainerUserRoutines 가 그린다
// 이 화면 묶음(03 · 회원 루틴 관리)에는 Figma 연결이 하나도 없다. 섹션 제목(회원정보 → 회원루틴 → 루틴추가 → 운동추가 → 세트추가)의 순서대로 잇는다
// 이동
//   수정하기 → 회원 일지 작성(1:12321, /trainer/users/{id}/routines/new?routine={일지 id}). 일지 수정 시안이 따로 없어서 작성 화면에 고른 일지를 채운다
//   오른쪽 아래 + 버튼 → 회원 일지 작성
//   뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 이 화면으로 들어오는 회원 상세(일지 작성)로 간다
// 회원 상세의 일지 작성이 이 화면으로 온다
// 제목 줄 오른쪽 20px 아이콘(1:12623)은 Figma 에서 투명(opacity 0)이라 넣지 않았다

export default async function Page(props) {
    const params = await props.params;
    const routineFormHref = `/trainer/users/${params.id}/routines/new`;

    return (
        // Figma 는 마지막 카드 아래 30.44px 에 + 버튼이 있다. 루틴이 많아져 끝까지 스크롤해도 마지막 카드가 + 버튼(9px 올린 자리)에 가리지 않게 같은 간격을 비운다
        // 바탕색, 글자색, 화면 높이는 레이아웃이 정한다
        <div className="pb-[179.44px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[12px]">
                <BackButton fallbackHref={`/trainer/users/${params.id}`} className="mt-[1px]"/>
                <UserJournalTitle centerUserId={params.id}/>
            </header>

            <main className="mt-[22px] px-[20px]">
                <TrainerUserRoutines centerUserId={params.id}/>
            </main>

            <TrainerTabBar selectedTabKey="users"/>

            {/* PROT / Icon Button (Kind=Icon Button 42). 회원 목록의 + 버튼과 같은 그림, 같은 자리 기준이다 */}
            {/* Figma 는 탭바(아래 20px)보다 10px 위에 둔다. 탭바를 아래 29px 로 통일해서 같은 10px 간격이 되게 9px 올린다 (Figma 아래 92px → 101px) */}
            {/* 탭바 뒤 띠보다 위에 그려지게 탭바 다음에 둔다. 그림자는 이 화면 Figma 값(PROT/Elevation/Level 52, 15%)이다. 다크 시안은 그림자가 없고 + 가 회색이다 */}
            <div className={floatingButtonBarClassName}>
                <Link href={routineFormHref} aria-label="회원 루틴 작성" className={`drop-shadow-[0px_5.053px_6.316px_rgba(245,67,54,0.15)] ${floatingButtonClassName}`}>
                    <FloatingAddIcon/>
                </Link>
            </div>
        </div>
    );
}
