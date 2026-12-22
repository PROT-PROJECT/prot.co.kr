import BackButton from "@/components/app/BackButton";
import TrainerActionBar from "@/components/user/TrainerActionBar";
import UserTrainerProfile from "@/components/user/UserTrainerProfile";

// 회원앱 트레이너 프로필(상세). Figma 프로필확인_회원 프레임(1:7709), 다크(31:24408) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// 주소의 id 는 트레이너(trainers) id 다. 사진 카드, 이름과 만족한 회원 수, 소개, 한마디, 자격증과 경력은 UserTrainerProfile 이 트레이너 프로필 API 로 그린다
// 이동: 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 트레이너 전체 탐색(1:7887, Figma 연결 대상)으로 간다
// 메시지는 그 트레이너와의 대화(/messages/{대화 id}), 예약하기는 예약(옵션)_회원(1:7841, /trainers/{id}/booking) 으로 간다 (TrainerActionBar)
export default async function Page(props) {
    const params = await props.params;
    return (
        // 하단 버튼 띠(84px) 위로 마지막 묶음 아래 91.86px 을 비운다. Figma 수정본은 리뷰 묶음을 지운 뒤에도 본문 높이가 그대로라 자격증 · 경력 아래가 144px 비어 있어서, 리뷰가 있던 때의 아래 여백을 그대로 둔다
        <div className="pb-[175.86px]">
            {/* 제목은 Figma 에서 화면 가운데보다 1px 왼쪽(50% - 1px)에, 뒤로가기 아이콘 가운데보다 0.67px 위에 있다 */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-center px-[20px] pt-[12px] pb-[14px]">
                <BackButton fallbackHref="/trainers"/>
                <h1 className="relative -top-[0.67px] -left-[1px] -my-[1px] font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">프로필</h1>
            </header>

            <main className="px-[20px]">
                <UserTrainerProfile trainerId={params.id}/>
            </main>

            <TrainerActionBar trainerId={params.id}/>
        </div>
    );
}
