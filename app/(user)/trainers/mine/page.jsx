import TrainerTabHeader from "@/components/user/TrainerTabHeader";
import UserTabBar from "@/components/user/UserTabBar";
import UserTrainerBoard from "@/components/user/UserTrainerBoard";

// 회원앱 트레이너 등록한 트레이너(마이 트레이너). Figma 트레이너 · 등록한 트레이너(1:8371), 다크(31:24259) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 이름 검색은 검색(1:8116), 필터 아이콘은 검색필터(1:8069) 바텀시트를 띄운다. 트레이너 전체 탐색과 같은 UserTrainerBoard 를 쓴다
// 목록은 지금 센터 명부 행과 이어진 트레이너(GET /api/trainers?is_mine=1)다. 카드는 트레이너 프로필(1:7709, /trainers/{id}) 로 간다 (TrainerCard)
// 제목 앞 "트레이너" 는 트레이너 전체 탐색(1:7887, /trainers) 과 이 화면을 오가는 탭이라 /trainers 로 링크한다. Figma 프로토타입 연결은 없다 (TrainerTabHeader)
// Figma 오른쪽 위 person_add 아이콘(1:8404)은 그림이 마스크 밖에 있어 렌더에 보이지 않아서 넣지 않았다
export default function Page() {
    return (
        // Figma 본문 영역이 탭바 쪽 아래 128px 위에서 끝나서, 끝까지 스크롤했을 때 마지막 카드가 같은 자리에 오게 비운다
        <div className="pb-[128px]">
            <TrainerTabHeader selectedTab="mine"/>

            <main>
                <UserTrainerBoard isMine/>
            </main>

            <UserTabBar selectedTabKey="trainer"/>
        </div>
    );
}
