import ThemeImg from "@/components/ThemeImg";

// 트레이너앱 시트 아래 버튼 줄 왼쪽의 52px 원형 메시지 버튼 (수업 상세 시트, 예약 요청 상세 시트). 그 회원과의 대화를 여는 처리는 쓰는 쪽이 넘긴다
// onClick: 대화 열기, disabled: 누를 수 없음 (대화로 넘어가는 동안 등)
export default function MessageIconButton({onClick, disabled}) {
    return (
        <button type="button" onClick={onClick} disabled={disabled} className="flex size-[52px] flex-none cursor-pointer items-center justify-center rounded-[115.327px] border-[1.153px] border-[var(--prot-color-supporting-eeeeef)] bg-[var(--prot-color-surface-default)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
            <ThemeImg className="size-[22.004px] flex-none" src="/images/trainer-schedule/icon_message.svg" darkSrc="/images/trainer-schedule/icon_message_dark.svg" width={22} height={22} alt="메시지"/>
        </button>
    );
}
