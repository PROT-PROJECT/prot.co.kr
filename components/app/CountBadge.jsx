// 빨간 원 안의 개수. Figma 메시지 · 대화 목록(1:6499)의 안 읽은 개수 원 크기다
// 메시지 대화 목록의 안 읽은 개수(MessageList)와 알림 오늘 제목 옆 개수(NotificationBoard)가 같이 쓴다 (알림 개수도 이 크기로 맞췄다, 사용자 지시 11-23)
// 개수는 API 값이라 원 크기(18px)를 최소로 두고 자리수가 늘면 옆으로 늘어난다
// 원 색은 Figma 수정본에서 두 자리 모두 color/brand/primary(#f54336)다 (전에는 ctaAccessible #d9362b 로 그렸다)

// 원 크기와 모서리. 개수를 받기 전 자리(Skeleton)도 같은 크기로 그린다
export const countBadgeShapeClassName = 'h-[18.004px] min-w-[18.004px] flex-none rounded-[138.068px]';

// count: 보여 줄 개수, className: 바깥 여백
export default function CountBadge({count, className = ''}) {
    return (
        <span className={`flex items-center justify-center bg-[var(--prot-color-brand-primary)] px-[5.002px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)] ${countBadgeShapeClassName} ${className}`}>
            {count}
        </span>
    );
}
