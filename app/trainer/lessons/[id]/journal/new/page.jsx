import LessonJournalForm from "@/components/trainer/LessonJournalForm";

// 트레이너앱 수업일지 작성. Figma 수업일지 · 작성(1:12240), 다크(31:28127)
// 수업일지 수정과 같은 화면이라 LessonJournalForm 을 같이 쓴다. 화면 설명과 이동은 그 부품에 적었다
// 수업 진행 중의 수업종료확정 모달에서 수업 종료하기로 들어온다 (Figma 연결은 없다)
export default async function Page(props) {
    const params = await props.params;
    return <LessonJournalForm lessonId={params.id} mode="new"/>;
}
