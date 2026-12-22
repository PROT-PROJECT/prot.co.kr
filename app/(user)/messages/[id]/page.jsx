import UserConversation from "@/components/user/UserConversation";

// 회원앱 메시지 대화. Figma 메시지 · 김민수 트레이너 · 일지 도착(1:6532, 다크 31:25673), 메시지 · 김민수 트레이너 · 수업 종료(860:21314) 390x844 기준
// 머리줄, 메시지, 수업 종료와 수업일지 도착 카드, 입력 줄은 대화 API 를 부르는 UserConversation 이 그린다
// 대화가 바뀌면 이전 대화의 메시지가 보이지 않게(QueryProvider 의 keepPreviousData) 대화 id 로 새로 그린다
export default async function Page(props) {
    const params = await props.params;
    return <UserConversation key={params.id} conversationId={params.id}/>;
}
