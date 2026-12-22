import LessonExerciseSetForm from "@/components/trainer/LessonExerciseSetForm";

// 트레이너앱 지난 수업 일지 작성의 운동 추가 세트 설정. 운동추가의 다음으로에서 들어온다. 화면과 이동은 LessonExerciseSetForm 에 적었다
export default async function Page(props) {
    const params = await props.params;
    return <LessonExerciseSetForm lessonId={params.lessonId}/>;
}
