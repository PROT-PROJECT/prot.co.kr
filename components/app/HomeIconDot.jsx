// 머리줄 아이콘 위의 4px 빨간 점. 회원앱, 트레이너앱 홈(1:5768, 1:10657)과 마이의 메시지 말풍선, 알림 종, 트레이너앱 일정(1:9306)의 수업 예약 승인 아이콘이 같이 쓴다
// 자리는 아이콘마다 Figma 값이 달라 className 으로 받는다 (아이콘 링크가 relative 다)
export default function HomeIconDot({className}) {
    return <span className={`absolute size-[4px] rounded-[4px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] ${className}`}/>;
}
