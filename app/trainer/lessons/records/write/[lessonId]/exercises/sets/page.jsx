import LessonExerciseSetForm from "@/components/trainer/LessonExerciseSetForm";

export default async function Page(props) {
    const params = await props.params;
    return <LessonExerciseSetForm lessonId={params.lessonId}/>;
}
