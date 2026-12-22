import {useEffect, useLayoutEffect, useState} from "react";

// 서버 렌더에서는 useLayoutEffect 가 돌지 않고 경고만 나서 useEffect 로 둔다
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// 1초마다 늘어나는 지난 시간(초). baseSeconds 는 baseAt(밀리초 시각)에 잰 지난 시간이고, 그 뒤로 지난 시간을 더한다
// 멈춘 동안(isRunning 이 false)은 baseSeconds 그대로다. 회원 운동 시간과 트레이너 수업 시간이 같이 쓰고, 둘 다 서버가 멈춘 시간을 빼고 잰 elapsed_seconds 와 받은 시각을 넘긴다
// 앱이 뒤로 가 있는 동안 타이머가 늦게 돌아도 맞게, 1초마다 더하지 않고 지금 시각과 baseAt 의 차이로 센다
// 처음 그릴 때는 baseAt 시각으로 세서 서버 렌더와 하이드레이션 렌더가 같은 값을 그리고(회원 홈 운동 타이머 카드 SSR), 화면에 보이기 전(useLayoutEffect)에 지금 시각으로 바꾼다
export default function useElapsedSeconds(baseSeconds, baseAt, isRunning) {
    const [now, setNow] = useState(baseAt);

    useIsomorphicLayoutEffect(() => {
        if (!isRunning) return;

        setNow(Date.now());
        const timer = setInterval(() => setNow(Date.now()), 1000);

        return () => clearInterval(timer);
    }, [isRunning, baseAt]);

    if (!isRunning) return baseSeconds;

    return baseSeconds + Math.max(0, Math.floor((now - baseAt) / 1000));
}
