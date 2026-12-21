import TrainerConversation from "@/components/trainer/TrainerConversation";

export default async function Page(props) {
    const params = await props.params;
    return <TrainerConversation conversationId={params.id}/>;
}
