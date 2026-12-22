import {useEffect, useState} from "react";

// 남은 시간(초)을 센다. start(초) 로 다시 시작한다 (인증번호 남은 시간)
// 앱이 뒤로 가 있는 동안 타이머가 늦게 돌아도 맞게, 1초마다 더하지 않고 끝나는 시각과 지금 시각의 차이로 센다
export default function useCountdown() {
    const [endsAt, setEndsAt] = useState(null);
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        if (endsAt === null) return;

        const timer = setInterval(() => {
            const currentTime = Date.now();
            setNow(currentTime);
            if (currentTime >= endsAt) clearInterval(timer);
        }, 1000);

        return () => clearInterval(timer);
    }, [endsAt]);

    const remainingSeconds = endsAt === null ? 0 : Math.max(0, Math.ceil((endsAt - now) / 1000));

    const start = (seconds) => {
        const startedAt = Date.now();
        setNow(startedAt);
        setEndsAt(startedAt + seconds * 1000);
    };

    return {remainingSeconds, start};
}
