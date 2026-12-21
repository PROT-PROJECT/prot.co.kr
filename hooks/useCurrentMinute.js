import {useEffect, useState} from "react";

export default function useCurrentMinute() {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        let timer;
        const waitNextMinute = () => {
            timer = setTimeout(() => {
                setNow(Date.now());
                waitNextMinute();
            }, 60000 - (Date.now() % 60000));
        };
        waitNextMinute();

        return () => clearTimeout(timer);
    }, []);

    return now;
}
