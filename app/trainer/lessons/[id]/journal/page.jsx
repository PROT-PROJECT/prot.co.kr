import TrainerLessonJournal from "@/components/trainer/TrainerLessonJournal";

export default async function Page(props) {
    const params = await props.params;
    return <TrainerLessonJournal lessonId={params.id}/>;
}
