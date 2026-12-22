// 운동 타이머 카드의 음영 (Figma PROT / 운동 타이머 / 그라데이션 988:21553). 홈 운동 타이머 카드와 나의 운동 타이머가 같이 쓴다
// 브랜드색 카드 위에 왼쪽 아래에서 오른쪽 위로 짙어지는 검정 음영을 깔고, 운동 중에만 좌우로 44px 를 4초 ease-in-out 으로 왕복한다
// 동작 줄이기를 켠 기기와 일시정지한 동안은 시작 자리에 멈춘다. 카드는 overflow-hidden 이어야 한다 (음영이 카드보다 넓다)
// isMoving: 움직일지 (운동 중이고 멈추지 않았을 때)
export default function WorkoutTimerShade({isMoving}) {
    return (
        <span
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-y-[8px] -right-[54px] -left-[20px] bg-[linear-gradient(121.57deg,rgba(0,0,0,0)_6.1404%,rgba(0,0,0,0.02)_20.175%,rgba(0,0,0,0.19)_39.474%,rgba(0,0,0,0.25)_63.158%,rgba(0,0,0,0.39)_93.86%)] ${isMoving ? 'animate-[workout-timer-shade_4s_ease-in-out_infinite_alternate] motion-reduce:animate-none' : ''}`}
        />
    );
}
