import BackButton from "@/components/app/BackButton";
import UserBlockList from "@/components/user/UserBlockList";

// 회원앱 채팅 설정. Figma 채팅설정_회원(1:5351), 다크 채팅설정_회원(31:25890) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다. 차단한 트레이너 수와 목록, 차단 해제는 UserBlockList 가 API 로 다룬다
// 뒤로가기는 Figma 연결대로 마이(1:5194)로 돌아가고, 기록이 없으면 /mypage 로 간다
// Figma 뒤로가기 아이콘은 이 화면만 23.996px 이다. 공용 뒤로가기(22px)를 쓰고 가운데를 Figma 아이콘 가운데(x 30, y 26)에 맞춘다
export default function Page() {
    return (
        <div>
            {/* 제목은 Figma 에서 화면 가운데보다 1.31px 오른쪽에 있다 */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[19px] pt-[12.13px]">
                <BackButton fallbackHref="/mypage" className="mt-[2.87px]"/>
                <h1 className="relative left-[1.31px] font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">채팅 설정</h1>
            </header>

            <main className="px-[20px]">
                <UserBlockList/>
            </main>
        </div>
    );
}
