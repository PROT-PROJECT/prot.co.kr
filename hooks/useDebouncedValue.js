import {useEffect, useState} from "react";

// 값이 delay(ms) 동안 바뀌지 않으면 그 값을 돌려준다. 입력할 때마다 목록을 부르지 않게 검색어, 슬라이더 값을 늦춰서 조회 조건에 넣을 때 쓴다
// 글자, 숫자처럼 같은 값이면 === 로 같은 값에만 쓴다. 객체는 그릴 때마다 새 값이 되어 계속 다시 늦춘다
export default function useDebouncedValue(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedValue(value), delay);

        return () => clearTimeout(timer);
    }, [value, delay]);

    return debouncedValue;
}
