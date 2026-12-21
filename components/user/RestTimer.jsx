'use client';

import {useState} from "react";
import useCountdown from "@/hooks/useCountdown";
import {formatElapsedClock} from "@/lib/util/utils";

export function useRestTimer() {
    const {remainingSeconds: countdownSeconds, start: startCountdown} = useCountdown();
    const [totalSeconds, setTotalSeconds] = useState(null);
    const [pausedSeconds, setPausedSeconds] = useState(null);
    const [isSkipped, setIsSkipped] = useState(false);

    const isPaused = pausedSeconds !== null;
    const remainingSeconds = isPaused ? pausedSeconds : countdownSeconds;
    const isResting = totalSeconds !== null && !isSkipped && remainingSeconds > 0;

    const start = (seconds) => {
        setTotalSeconds(seconds);
        setPausedSeconds(null);
        setIsSkipped(false);
        startCountdown(seconds);
    };

    const pause = () => setPausedSeconds(countdownSeconds);

    const resume = () => {
        startCountdown(pausedSeconds);
        setPausedSeconds(null);
    };

    const skip = () => {
        setIsSkipped(true);
        setPausedSeconds(null);
    };

    return {totalSeconds, remainingSeconds, isResting, isPaused, start, pause, resume, skip};
}

export function RestTimerButton({timer}) {
    const remainingPercent = timer.remainingSeconds / timer.totalSeconds * 100;

    return (
        <button
            type="button"
            onClick={timer.skip}
            className="@container relative min-w-0 flex-[1_0_0] cursor-pointer overflow-hidden rounded-[100px] bg-[var(--prot-color-brand-primary-alpha-10)] text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-text-primary)]"
        >
            <span aria-hidden="true" className="absolute inset-y-0 left-0 rounded-[100px] bg-[var(--prot-color-brand-primary-alpha-13)] transition-[width] duration-1000 ease-linear dark:bg-[var(--prot-color-brand-primary-alpha-20)]" style={{width: `${remainingPercent}%`}}/>
            <span className="relative flex h-[48px] items-center justify-between gap-[8px] px-[18px]">
                <span role="timer" className="font-extrabold whitespace-nowrap tabular-nums text-[length:var(--prot-labellarge-fontsize)] leading-[var(--prot-labellarge-lineheight)]">휴식 {formatElapsedClock(timer.remainingSeconds)}</span>
                <span className="flex flex-none items-center gap-[4px] font-bold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]">
                    <span className="@max-[190px]:sr-only">건너뛰기</span>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                        <path d="M2.91602 7H11.0827M7.58268 10.5L11.0827 7L7.58268 3.5" stroke="currentColor" strokeWidth="1.45833" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                </span>
            </span>
        </button>
    );
}
