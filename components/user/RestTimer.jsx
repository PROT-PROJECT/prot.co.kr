'use client';

import {useState} from "react";
import useCountdown from "@/hooks/useCountdown";
import {formatElapsedClock} from "@/lib/util/utils";

// 루틴 진행의 휴식 타이머 (사용자 지시 11-24 시안 C, 정해야할것 연동-20)
// 세트를 마치면 하단 버튼 줄의 [세트 완료] 자리가 휴식 막대로 바뀌어 그 운동의 휴식 시간(rest_seconds)을 센다. 다 세거나 막대를 눌러 건너뛰면 [세트 완료] 로 돌아온다
// 모달을 띄우지 않아서 쉬는 동안 다음 세트의 무게, 횟수를 고칠 수 있다. 운동을 일시정지하면 휴식 시간도 같이 멈추고 이어 센다 (WorkoutProgress 가 pause, resume 을 부른다)
// 남은 시간은 useCountdown 이 끝나는 시각과 지금 시각의 차이로 세서 앱이 뒤로 가 있다 돌아와도 맞다. 서버에는 저장하지 않는다 (정해야할것 09-G)

// 휴식 타이머 상태. start(초) 로 세기 시작하고 pause, resume 으로 멈추고 이어 세며 skip 으로 건너뛴다. 남은 시간이 0 이 되면 저절로 끝난다
// 멈춘 동안은 멈춘 때의 남은 초(pausedSeconds)를 보여 주고, 이어 셀 때 그 초부터 다시 센다. 멈춘 동안 뒤에서 도는 카운트다운 값은 쓰지 않는다
export function useRestTimer() {
    const {remainingSeconds: countdownSeconds, start: startCountdown} = useCountdown();
    // 이번 휴식의 전체 초. 휴식을 한 번도 시작하지 않았으면 null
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

// 휴식 막대. [세트 완료] 자리에서 남은 휴식 시간을 세고, 누르면 휴식을 건너뛴다
// 남은 비율만큼 진한 막대를 그린다. 1초마다 줄어드는 사이를 이어 그리려고 폭 전환을 1초 등속으로 둔다
// 안의 글자는 양옆 여백까지 189px 이 필요하다. 막대가 190px 보다 좁은 화면(폭 360px 에서 180px)은 '건너뛰기' 글자를 숨기고 화살표만 남긴다 (읽어 주는 글자는 남긴다)
// timer: useRestTimer 결과 (쉬는 중일 때만 그린다)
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
                {/* 숫자 폭을 같게 둬서 1초마다 글자가 흔들리지 않게 한다 */}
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
