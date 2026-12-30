import Link from "next/link";
import BackButton from "@/components/app/BackButton";
import ThemeImg from "@/components/ThemeImg";
import PtFabMenu from "@/components/user/PtFabMenu";
import MyPtLessons from "@/components/user/MyPtLessons";

// 회원앱 마이피티(PT). Figma 마이피티(1:6119, + 메뉴 접힘), 마이피티(1:6634, + 메뉴 펼침), 다크(31:23551, 31:23706) 390x844 기준
// 두 프레임은 + 메뉴만 다른 같은 화면이라 펼침은 PtFabMenu 의 화면 안 상태로 그린다. 하단 탭바는 Figma 에 없다
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 이동: 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 Figma 연결 대상인 홈_회원(1:5768)으로 간다
// 다가오는 일정과 지난 수업 카드는 MyPtLessons 가 수업 API(GET /api/lessons)로 그린다
export default function Page() {
    return (
        // + 버튼(아래 24px, 56px)이 마지막 카드를 가리지 않게 끝까지 스크롤했을 때 카드가 버튼 위에서 끝나도록 비운다
        <div className="pb-[80px]">
            {/* 제목은 Figma 에서 화면 가운데보다 0.26px 오른쪽에 있다. Figma 뒤로가기 화살표 가운데(29.5, 26)에 22px 아이콘 화살표 가운데를 맞춘다 */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[18.96px] pt-[10px]">
                <BackButton fallbackHref="/home" className="mt-[5px]"/>
                <h1 className="relative left-[0.26px] font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">PT</h1>
                {/* 시안 머리줄 오른쪽의 달력 아이콘. 신청 내역으로 간다 */}
                <Link href="/pt/requests" aria-label="신청 내역" className="relative mt-[4px] justify-self-end touch-target">
                    <ThemeImg src="/images/trainer-schedule/icon_calendar.svg" darkSrc="/images/trainer-schedule/icon_calendar_dark.svg" width={22} height={22} alt=""/>
                </Link>
            </header>

            <MyPtLessons/>

            <PtFabMenu/>
        </div>
    );
}
