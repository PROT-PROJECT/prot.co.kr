import {useCallback, useState} from "react";
import {holidayKey} from "@/components/owner/ownerHours";
import {formatTimeText} from "@/lib/util/utils";

export default function useOwnerHours(initialHours) {
    const [hours, setHours] = useState(initialHours);

    const changeTime = (dayKey, field, value) => {
        setHours(prev => prev.map(day => (day.key === dayKey ? {...day, [field]: formatTimeText(value)} : day)));
    };

    const toggleClosed = dayKey => {
        setHours(prev => prev.map(day => (day.key === dayKey ? {...day, isClosed: !day.isClosed} : day)));
    };

    const resetHours = useCallback(() => setHours(initialHours), [initialHours]);

    const weekHours = hours.filter(day => day.key !== holidayKey);
    const holidayHours = hours.find(day => day.key === holidayKey);

    return {weekHours, holidayHours, changeTime, toggleClosed, resetHours};
}
