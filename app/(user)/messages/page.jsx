import {MessageListLayout} from "@/components/app/MessageList";
import UserConversationList from "@/components/user/UserConversationList";

// 회원앱 메시지 대화 목록. Figma 메시지 · 대화 목록(1:6499), 다크(31:25640) 390x844 기준
// 머리줄과 행 모양은 트레이너앱 대화 목록과 같이 쓰는 MessageList 부품이 그리고, 대화는 UserConversationList 가 API 로 받는다
// 대화 행은 대화 화면(Figma 메시지 · 김민수 트레이너 · 일지 도착 1:6532, /messages/{id})으로 간다. Figma 는 첫 행(1:6504)에만 연결을 걸었지만 같은 행이라 모든 행을 링크로 둔다
// 뒤로가기는 Figma 연결이 없다. 이전 화면으로 돌아가고, 기록이 없으면 이 화면으로 오는 연결이 있는 홈(1:5768)으로 간다
export default function Page() {
    return (
        <MessageListLayout fallbackHref="/home">
            <UserConversationList/>
        </MessageListLayout>
    );
}
