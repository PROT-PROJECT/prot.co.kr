import BackButton from "@/components/app/BackButton";
import TrainerMyProfile from "@/components/trainer/TrainerMyProfile";

// 트레이너앱 내 프로필. Figma 내 프로필_트레이너(1:8497), 다크(31:30996) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 사진 카드, 이름과 만족한 회원 수, 소개(더보기), 한마디, 자격증 · 경력은 회원앱 트레이너 프로필(1:7709)과 같은 Figma 컴포넌트라 같은 부품을 쓴다
// 화면 값은 TrainerMyProfile 이 내 프로필 API 로 그린다
// 들어오는 연결: 마이의 프로필 카드 (마이 화면의 결정, 퍼블리싱 결정 트레이너앱.md)
// Figma 뒤로가기 화살표(1:8502)는 프로필편집(1:8648)으로 가는 연결이 걸려 있지만, 이 화면으로 들어오는 화면이 마이라서 이전 화면으로 돌아가고 기록이 없으면 마이로 간다
// 제목 줄 오른쪽 아이콘(1:8504)은 Figma 에서 투명(opacity 0)이라 넣지 않았다
export default function Page() {
    return (
        // Figma 본문은 자격증 · 경력 카드 아래로 144px 을 비운다 (본문 컨테이너 아래 여백)
        // 바탕색, 글자색, 화면 높이는 레이아웃이 정한다
        <div className="pb-[144px]">
            <header className="px-[20px] pt-[12px] pb-[14px]">
                <BackButton fallbackHref="/trainer/mypage"/>
            </header>

            <main className="px-[20px]">
                <TrainerMyProfile/>
            </main>
        </div>
    );
}
