import LessonJournalForm from "@/components/trainer/LessonJournalForm";

// 트레이너앱 수업일지 수정. Figma 수업일지 · 수정(1:12160), 다크(31:28047)
// 수업일지 작성과 같은 화면이라 LessonJournalForm 을 같이 쓴다. 화면 설명과 이동은 그 부품에 적었다
// 수업일지 확인의 오른쪽 위 연필 아이콘으로 들어온다 (Figma 연결은 없다)
export default async function Page(props) {
    const params = await props.params;
    return <LessonJournalForm lessonId={params.id} mode="edit"/>;
}
