import {MessageListLayout} from "@/components/app/MessageList";
import UserConversationList from "@/components/user/UserConversationList";

export default function Page() {
    return (
        <MessageListLayout fallbackHref="/home">
            <UserConversationList/>
        </MessageListLayout>
    );
}
