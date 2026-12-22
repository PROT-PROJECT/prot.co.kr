import BackButton from "@/components/app/BackButton";
import TrainerUserDetail from "@/components/trainer/TrainerUserDetail";
import {headerTitleClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";

// 트레이너앱 회원 상세. Figma 회원정보_트레이너(1:11899), 다크(31:27573) 390x844 기준
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다. 주소의 id 는 회원(CenterUser) id 다
// Figma 는 제목 줄 아래를 718px 높이의 안쪽 스크롤로 그렸다. 문서 스크롤로 바꾸고 모든 카드를 그린다
// 제목 줄 오른쪽 더보기 아이콘(1:11906)은 Figma 에서 투명(opacity 0)이라 넣지 않았다
// 이동
//   수업 시작하기 → 수업시작확정(1:12119) 모달 (TodayLessonCard)
//   PT 내역 카드 → 수업일지 확인(1:12048, /trainer/lessons/{id}/journal). Figma 는 첫 카드에만 연결이 있고, 같은 모양의 다른 카드도 그 수업의 일지로 간다
//   일지 작성 → 회원루틴_트레이너(1:12432, /trainer/users/{id}/routines). Figma 연결은 없다. 회원루틴과 회원 일지 작성(1:12321)으로 들어오는 연결이 없어서, 목록으로 보내면 목록의 + 로 작성까지 이어진다
//   메시지 → 메시지 대화 상세(1:11183, /trainer/messages/{대화 id}). Figma 연결은 없다
// 뒤로가기는 Figma 연결이 없다. 이전 화면으로 돌아가고, 기록이 없으면 회원 목록으로 간다
// 본문 값은 회원 상세와 PT 내역 API 로 TrainerUserDetail 이 그린다

export default async function Page(props) {
    const params = await props.params;
    return (
        // Figma 안쪽 스크롤 영역이 화면 아래 21px 위에서 끝나서, 끝까지 스크롤했을 때 마지막 카드가 같은 자리에 오게 비운다
        // 바탕색, 글자색, 화면 높이는 레이아웃이 정한다
        <div className="pb-[21px]">
            {/* 제목은 Figma 에서 화면 가운데보다 1px 오른쪽에 있다 (오른쪽 투명 아이콘 20px 과 뒤로가기 22px 사이 가운데) */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[12px]">
                <BackButton fallbackHref="/trainer/users" className="mt-[1px]"/>
                <h1 className={`relative left-[1px] font-semibold ${headerTitleClassName} ${primaryTextClassName}`}>회원 상세</h1>
            </header>

            <main className="px-[20px]">
                <TrainerUserDetail centerUserId={params.id}/>
            </main>
        </div>
    );
}
