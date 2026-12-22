import TrainerTabHeader from "@/components/user/TrainerTabHeader";
import UserTabBar from "@/components/user/UserTabBar";
import UserTrainerBoard from "@/components/user/UserTrainerBoard";

// 회원앱 트레이너 전체 탐색. Figma 트레이너 전체 탐색 프레임(1:7887), 다크(31:24117) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 머리줄 "트레이너 | 마이 트레이너" 탭은 등록한 트레이너 화면과 같이 쓰는 TrainerTabHeader 가 그린다
// 이름 검색과 필터는 바텀시트(Figma 검색, 검색필터)를 여는 버튼이다
// 검색창, 분야 칩, 필터, 카드 목록은 UserTrainerBoard 가 지금 센터 트레이너 목록(GET /api/trainers)으로 그린다
export default function Page() {
    return (
        // Figma 본문 영역이 탭바 쪽 아래 128px 위에서 끝나서, 끝까지 스크롤했을 때 마지막 카드가 같은 자리에 오게 비운다
        <div className="pb-[128px]">
            <TrainerTabHeader selectedTab="all"/>

            <main>
                <UserTrainerBoard/>
            </main>

            <UserTabBar selectedTabKey="trainer"/>
        </div>
    );
}
