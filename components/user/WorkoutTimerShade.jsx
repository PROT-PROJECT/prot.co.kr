// 운동 타이머 카드의 번지는 그라데이션 바탕 (Figma PROT / 운동 타이머 / 진행 중). 라이트, 다크 그림이 따로 있다
// 운동 중에만 좌우로 44px 를 4초 ease-in-out 으로 왕복한다. 일시정지한 동안과 동작 줄이기를 켠 기기에서는 Figma 모습 그대로 멈춘다
// 움직일 때는 오른쪽 빈틈이 생기지 않게 그림을 카드보다 44px 넓게 깐다. 카드는 overflow-hidden 이어야 한다
// isMoving: 움직일지 (운동 중이고 멈추지 않았을 때)
export default function WorkoutTimerShade({isMoving}) {
    return (
        <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 bg-[url('/images/user-home/bg_workout_timer.png')] bg-[length:100%_100%] dark:bg-[url('/images/user-home/bg_workout_timer_dark.png')] ${isMoving ? '-right-[44px] animate-[workout-timer-shade_4s_ease-in-out_infinite_alternate] motion-reduce:right-0 motion-reduce:animate-none' : 'right-0'}`}
        />
    );
}
