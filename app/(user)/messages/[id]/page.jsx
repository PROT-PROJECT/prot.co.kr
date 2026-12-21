import UserConversation from "@/components/user/UserConversation";

export default async function Page(props) {
    const params = await props.params;
    return <UserConversation key={params.id} conversationId={params.id}/>;
}
