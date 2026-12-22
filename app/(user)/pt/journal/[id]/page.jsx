import BackButton from "@/components/app/BackButton";
import LessonJournalDetail from "@/components/user/LessonJournalDetail";

// 회원앱 수업일지확인. Figma 수업일지확인(1:6274), 다크(31:24018) 390x844 기준
// 주소의 id 는 수업(Lesson) id 다. 마이피티 지난 수업 카드의 화살표가 그 수업 id 로 연다 (08 프론트 연동 때 바꿀 것)
// 좌표는 상태바(44px) 아래 본문(y 47) 기준이다
// 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 Figma 연결 대상인 마이피티(1:6119, /pt)로 간다
// 트레이너 카드, 운동 기록, 오늘 총평, 첨부 자료는 LessonJournalDetail 이 수업일지 API(GET /api/lessons/{lesson})와 링크 미리보기 API 로 그린다
export default async function Page(props) {
    const params = await props.params;
    return (
        // Figma 안쪽 스크롤 영역이 화면 아래 10px 위에서 끝난다
        <div className="pb-[10px]">
            {/* 제목은 Figma 에서 화면 가운데보다 0.12px 오른쪽에 있다. Figma 뒤로가기 화살표 가운데(29.5, 26)에 22px 아이콘 화살표 가운데를 맞춘다 */}
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[18.96px] pt-[12.15px]">
                <BackButton fallbackHref="/pt" className="mt-[2.85px]"/>
                <h1 className="relative left-[0.12px] font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">수업일지</h1>
            </header>

            <LessonJournalDetail lessonId={params.id}/>
        </div>
    );
}
