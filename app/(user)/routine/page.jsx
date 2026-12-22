import BackButton from "@/components/app/BackButton";
import UserRoutineList from "@/components/user/UserRoutineList";
import UserTabBar from "@/components/user/UserTabBar";

// 회원앱 루틴 확인(트레이너 작성 루틴 목록). Figma 루틴확인_회원(1:6946), 다크(31:22914) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다. 루틴 카드는 GET /api/routines 값이다 (UserRoutineList)
// 이동: 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 Figma 연결 대상인 마이피티(1:6119, /pt) 로 간다
// 루틴 시작은 운동을 시작하고 루틴 시작시_회원(1:7253, /routine/workout?workout_id=) 으로 간다
// 나의 운동(/workout)의 나의 루틴 카드(860:17078)가 이 화면으로 온다. 수정본 홈의 [운동 시작] 은 운동 시작 모달을 띄운다 (12-04)
// Figma 머리줄 오른쪽 20px 아이콘(1:7137)은 투명(opacity 0)이라 넣지 않았다
// Figma 수정본 탭바는 홈이 고른 탭(Bottom Navigation, Selected=홈)이고 홈 탭을 누르면 홈으로 간다. 공용 탭바가 하위 화면의 고른 탭을 링크로 그린다
export default function Page() {
    return (
        // Figma 본문 영역은 아래 90.11px 을 비우지만 탭바 뒤 띠(120px)가 더 높아서 띠 높이만큼 비운다
        <div className="pb-[120px]">
            {/* 제목은 Figma 에서 화면 가운데보다 1px 오른쪽에 있다 (오른쪽 투명 아이콘이 뒤로가기보다 2px 작아서) */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-center px-[20px] pt-[12px]">
                <BackButton fallbackHref="/pt"/>
                <h1 className="relative left-[1px] font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">트레이너 작성 루틴</h1>
            </header>

            <main className="mt-[22px] px-[20px]">
                <UserRoutineList/>
            </main>

            <UserTabBar selectedTabKey="home"/>
        </div>
    );
}
