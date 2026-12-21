export default function WorkoutTimerShade({isMoving}) {
    return (
        <span
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-y-[8px] -right-[54px] -left-[20px] bg-[linear-gradient(121.57deg,rgba(0,0,0,0)_6.1404%,rgba(0,0,0,0.02)_20.175%,rgba(0,0,0,0.19)_39.474%,rgba(0,0,0,0.25)_63.158%,rgba(0,0,0,0.39)_93.86%)] ${isMoving ? 'animate-[workout-timer-shade_4s_ease-in-out_infinite_alternate] motion-reduce:animate-none' : ''}`}
        />
    );
}
