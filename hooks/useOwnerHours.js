import {useCallback, useState} from "react";
import {holidayKey} from "@/components/owner/ownerHours";
import {formatTimeText} from "@/lib/util/utils";

// 대표 웹 요일별 시간 설정(헬스장 정보 운영 시간, 상담 시간 설정 모달)의 값과 바꾸는 함수
// 시간 칸은 고르는 화면이 Figma 에 없어 글자 칸으로 두고 HH:MM 모양으로 맞춘다 (시간 범위, 시작/끝 순서는 검사하지 않는다)
// 휴무를 켜면 그 요일 시간 칸을 막는다 (막는 것은 OwnerHoursRow 가 isClosed 로 한다)
// initialHours: 처음 값 [{key, label, start, end, isClosed}] (components/owner/ownerHours)
// weekHours: 월 ~ 일 줄, holidayHours: 공휴일 줄, changeTime(dayKey, field, value): 시간 칸 입력, toggleClosed(dayKey): 휴무 스위치, resetHours(): 처음 값으로 되돌리기
export default function useOwnerHours(initialHours) {
    const [hours, setHours] = useState(initialHours);

    const changeTime = (dayKey, field, value) => {
        setHours(prev => prev.map(day => (day.key === dayKey ? {...day, [field]: formatTimeText(value)} : day)));
    };

    const toggleClosed = dayKey => {
        setHours(prev => prev.map(day => (day.key === dayKey ? {...day, isClosed: !day.isClosed} : day)));
    };

    // 띄운 화면을 열 때 effect 에서 부르기도 해서, 그릴 때마다 새 함수가 되지 않게 둔다 (새 함수면 effect 가 매번 돌아 입력값이 처음 값으로 돌아간다)
    const resetHours = useCallback(() => setHours(initialHours), [initialHours]);

    const weekHours = hours.filter(day => day.key !== holidayKey);
    const holidayHours = hours.find(day => day.key === holidayKey);

    return {weekHours, holidayHours, changeTime, toggleClosed, resetHours};
}
