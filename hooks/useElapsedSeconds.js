import {useEffect, useLayoutEffect, useState} from "react";

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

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
