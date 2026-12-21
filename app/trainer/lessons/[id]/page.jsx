import LessonProgress from "@/components/trainer/LessonProgress";

export default async function Page(props) {
    const params = await props.params;
    return <LessonProgress lessonId={params.id}/>;
}
