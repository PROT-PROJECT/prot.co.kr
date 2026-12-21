import LessonJournalForm from "@/components/trainer/LessonJournalForm";

export default async function Page(props) {
    const params = await props.params;
    return <LessonJournalForm lessonId={params.id} mode="edit"/>;
}
