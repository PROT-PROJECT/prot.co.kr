import ThemeImg from "@/components/ThemeImg";
import {labelClassName, primaryTextClassName} from "@/components/user/WorkoutScreenParts";

export default function WorkoutPauseButton({isDisabled, isPaused, onClick, className}) {
    return (
        <button type="button" onClick={onClick} disabled={isDisabled} className={`flex w-[132px] flex-none cursor-pointer items-center justify-center gap-[4px] rounded-[48px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] disabled:cursor-default disabled:opacity-40 dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-background-secondary)] ${className}`}>
            {isPaused
                ? <ThemeImg className="flex-none" src="/images/user-routine/icon_play.svg" darkSrc="/images/user-routine/icon_play_dark.svg" width={20} height={20} alt=""/>
                : <ThemeImg className="flex-none" src="/images/user-routine/icon_pause.svg" darkSrc="/images/user-routine/icon_pause_dark.svg" width={20} height={20} alt=""/>}
            <span className={`font-semibold whitespace-nowrap ${labelClassName} ${primaryTextClassName}`}>{isPaused ? '계속하기' : '일시정지'}</span>
        </button>
    );
}
