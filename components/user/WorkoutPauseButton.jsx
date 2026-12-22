import ThemeImg from "@/components/ThemeImg";
import {labelClassName, primaryTextClassName} from "@/components/user/WorkoutScreenParts";

// 운동 일시정지 버튼. Figma 루틴 시작시_회원(1:7253) 하단 버튼 줄의 PROT / Controls Pause (132px)
// 루틴 진행과 나의 운동의 아래 버튼 줄이 같이 쓴다. 나의 운동은 Figma 에 없어 루틴 진행과 같은 버튼을 [운동 종료] 왼쪽에 둔다 (고객 요청 12-11)
// 운동 시간을 멈추고(서버에 저장한다), 멈춘 동안은 재생 아이콘과 '계속하기' 로 바뀌어 누르면 이어 센다 (사용자 지시 11-24, 정해야할것 09-G)
// 홈 운동 타이머 카드의 [일시정지] 와 같은 운동 상태라, 어느 화면에서 멈춰도 다른 화면에 멈춘 모습으로 보인다
// 높이는 옆 주 버튼에 맞춰 쓰는 쪽이 정한다 (루틴 진행 48px, 나의 운동 52px)
// isDisabled: 요청 중이거나 로딩 중, isPaused: 운동을 멈춘 동안, onClick: 멈추거나 이어 센다, className: 높이
export default function WorkoutPauseButton({isDisabled, isPaused, onClick, className}) {
    return (
        <button type="button" onClick={onClick} disabled={isDisabled} className={`flex w-[132px] flex-none cursor-pointer items-center justify-center gap-[4px] rounded-[48px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] disabled:cursor-default disabled:opacity-40 dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-background-secondary)] ${className}`}>
            {isPaused
                ? <ThemeImg className="flex-none" src="/images/user-routine/icon_play.svg" darkSrc="/images/user-routine/icon_play_dark.svg" width={20} height={20} alt=""/>
                : <ThemeImg className="flex-none" src="/images/user-routine/icon_pause.svg" darkSrc="/images/user-routine/icon_pause_dark.svg" width={20} height={20} alt=""/>}
            {/* Figma 수정본 PROT / Controls Pause 글자는 Label SemiBold 14px 다 */}
            <span className={`font-semibold whitespace-nowrap ${labelClassName} ${primaryTextClassName}`}>{isPaused ? '계속하기' : '일시정지'}</span>
        </button>
    );
}
