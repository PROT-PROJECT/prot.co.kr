import RoutineSetForm from "@/components/trainer/RoutineSetForm";

// 트레이너앱 세트 설정. Figma 세트 설정 · 기본(1:12818, 다크 31:28832), 세트 설정 · 휴식·템포·RPE 펼침(1:12987, 다크 31:29000)
// 운동추가의 다음으로에서 들어온다. 화면과 이동은 RoutineSetForm 에 적었다
export default async function Page(props) {
    const params = await props.params;
    return <RoutineSetForm centerUserId={params.id}/>;
}
