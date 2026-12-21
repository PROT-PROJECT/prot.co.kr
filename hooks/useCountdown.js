import {useEffect, useState} from "react";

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
