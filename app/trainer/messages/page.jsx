import {MessageListLayout} from "@/components/app/MessageList";
import TrainerConversationList from "@/components/trainer/TrainerConversationList";

// 트레이너앱 메시지 회원 대화 목록. Figma 메시지 · 회원 대화 목록(1:10980), 다크(31:27222) 390x844 기준
// 회원앱 대화 목록(1:6499)과 머리줄, 행, 색이 같고 행 왼쪽 프로필만 없어서 같은 MessageList 부품으로 그리고, 대화는 TrainerConversationList 가 API 로 받는다
// 대화 행은 대화 상세(1:11183, /trainer/messages/{id})로 간다. Figma 는 첫 행(1:10985)에만 연결을 걸었지만 같은 행이라 모든 행을 링크로 둔다
// 뒤로가기는 Figma 연결이 없다. 이전 화면으로 돌아가고, 기록이 없으면 이 화면으로 오는 연결이 있는 홈(1:10657)으로 간다
export default function Page() {
    return (
        <MessageListLayout fallbackHref="/trainer/home">
            <TrainerConversationList/>
        </MessageListLayout>
    );
}
