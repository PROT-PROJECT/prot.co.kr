import BackButton from "@/components/app/BackButton";
import LessonSatisfactionResponse from "@/components/user/LessonSatisfaction";

// 회원앱 수업 만족도. Figma 수업 만족도 · 응답(1:8275), 다크(31:24540) 390x844 기준
// 주소의 id 는 수업(Lesson) id 다. 메시지 대화의 수업 종료, 수업일지 도착 카드의 [만족도 응답]이 그 수업 id 로 연다
// 좌표는 상태바(44px) 아래 본문(y 47) 기준이다
// 뒤로가기는 Figma 대로 이전 화면(BACK)으로 돌아가고, 기록이 없으면 이 화면으로 오는 연결이 있는 대화 목록(/messages)으로 간다
// Figma 뒤로가기 화살표 가운데(29.5, 24)에 22px 아이콘 화살표 가운데를 맞춘다 (수업일지확인 머리줄과 같은 여백)
export default async function Page(props) {
    const params = await props.params;
    return (
        <>
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[18.96px] pt-[10px]">
                <BackButton fallbackHref="/messages" className="mt-[3px]"/>
                <h1 className="font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">수업 만족도</h1>
            </header>

            <LessonSatisfactionResponse lessonId={params.id}/>
        </>
    );
}
