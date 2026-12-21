import TrainerNewsPost from "@/components/trainer/TrainerNewsPost";

export default async function Page(props) {
    const params = await props.params;
    return (
        <TrainerNewsPost noticeId={params.id}/>
    );
}
