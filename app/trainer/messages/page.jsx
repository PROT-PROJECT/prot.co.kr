import {MessageListLayout} from "@/components/app/MessageList";
import TrainerConversationList from "@/components/trainer/TrainerConversationList";

export default function Page() {
    return (
        <MessageListLayout fallbackHref="/trainer/home">
            <TrainerConversationList/>
        </MessageListLayout>
    );
}
