import {useRef} from "react";

// 가로로 50px 넘게 밀면 왼쪽은 다음, 오른쪽은 이전이다. 세로 스크롤은 건드리지 않는다
export default function useSwipe(onPrevious, onNext) {
    const start = useRef(null);

    return {
        onTouchStart: (event) => {
            start.current = event.touches[0];
        },
        onTouchEnd: (event) => {
            if (!start.current) return;

            const dx = event.changedTouches[0].clientX - start.current.clientX;
            const dy = event.changedTouches[0].clientY - start.current.clientY;
            start.current = null;
            if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;

            if (dx > 0) onPrevious();
            else onNext();
        },
    };
}
