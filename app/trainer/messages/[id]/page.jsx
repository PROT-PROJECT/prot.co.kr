import TrainerConversation from "@/components/trainer/TrainerConversation";

// 트레이너앱 메시지 회원 대화 상세. Figma 메시지 · 회원 대화 상세(1:11183), 다크(31:27249) 390x844 기준
// 화면 값과 보내기, 읽음은 대화 API 로 TrainerConversation 이 한다. 화면 설명과 이동은 그 부품에 적었다
// 회원 대화 목록의 대화 행, 회원 상세와 예약 요청 시트의 메시지로 들어온다
export default async function Page(props) {
    const params = await props.params;
    return <TrainerConversation conversationId={params.id}/>;
}
