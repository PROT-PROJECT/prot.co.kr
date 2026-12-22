import {useEffect, useState} from "react";

// 분이 바뀔 때마다 다시 그리게 지금 시각(밀리초)을 준다 (트레이너앱 홈 다음 수업 카드의 '10분 후 시작')
// 앱이 뒤로 가 있는 동안 타이머가 늦게 돌아도 맞게, 1분마다 더하지 않고 다음 분이 시작하는 때를 그때마다 다시 잰다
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
