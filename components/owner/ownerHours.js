import {FormatWeekday, Weekday} from "@/enums/types";
import Regex from "@/lib/util/regex";

export const holidayKey = Weekday.HOLIDAY;

export const initialOwnerHours = [
    {key: Weekday.MON, label: FormatWeekday[Weekday.MON], start: '06:00', end: '23:00', isClosed: false},
    {key: Weekday.TUE, label: FormatWeekday[Weekday.TUE], start: '06:00', end: '23:00', isClosed: false},
    {key: Weekday.WED, label: FormatWeekday[Weekday.WED], start: '06:00', end: '23:00', isClosed: false},
    {key: Weekday.THU, label: FormatWeekday[Weekday.THU], start: '06:00', end: '23:00', isClosed: false},
    {key: Weekday.FRI, label: FormatWeekday[Weekday.FRI], start: '06:00', end: '23:00', isClosed: false},
    {key: Weekday.SAT, label: FormatWeekday[Weekday.SAT], start: '08:00', end: '20:00', isClosed: false},
    {key: Weekday.SUN, label: FormatWeekday[Weekday.SUN], start: '09:00', end: '18:00', isClosed: false},
    {key: holidayKey, label: FormatWeekday[holidayKey], start: '09:00', end: '18:00', isClosed: true},
];

export const toOwnerHours = (centerHours) => centerHours.map(hour => ({
    key: hour.day,
    label: FormatWeekday[hour.day],
    start: hour.start_time,
    end: hour.end_time,
    isClosed: hour.is_closed === 1,
}));

export const isOwnerHoursFilled = (hours) => hours.every(day => Regex.HOUR_MINUTE.test(day.start) && Regex.HOUR_MINUTE_END.test(day.end));

export const toCenterHoursParams = (hours) => hours.map(day => ({
    day: day.key,
    start_time: day.start,
    end_time: day.end,
    is_closed: day.isClosed ? 1 : 0,
}));
