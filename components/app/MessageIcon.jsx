// 메시지(대화 목록)로 가는 머리줄 편지 아이콘 (Figma 트레이너앱 홈 1:10657 머리줄)
// 선은 글자색(currentColor)이고 색과 크기는 className 으로 준다. 선 굵기는 옆 종 아이콘(icon_bell.svg)에 맞춘다
// 이름은 아이콘을 감싼 링크의 aria-label 이 맡아서 그림은 스크린 리더에서 숨긴다
export default function MessageIcon({className}) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`block ${className}`}>
            <rect x="2.5" y="4.5" width="19" height="15" rx="3"/>
            <path d="M3.5 7.5 12 13.5l8.5-6"/>
        </svg>
    );
}
