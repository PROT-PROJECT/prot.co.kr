import TrainerDirectLesson from "@/components/trainer/TrainerDirectLesson";

// 수업 직접 등록. Figma '일정 / 수업 직접 등록'(2186:56604). 주소의 id 는 회원(CenterUser) id 다
export default async function Page(props) {
    const params = await props.params;

    return <TrainerDirectLesson centerUserId={params.id}/>;
}
