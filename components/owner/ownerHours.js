import {FormatWeekday, Weekday} from "@/enums/types";
import Regex from "@/lib/util/regex";

// 대표 웹 요일별 시간 설정의 줄 값 [{key, label, start, end, isClosed}] (월 ~ 일, 공휴일)
// key 는 백엔드 요일 값(Weekday, MON ~ SUN, HOLIDAY), label 은 요일 이름이다
// 헬스장 정보의 운영 시간(설정01 1:14584)과 상담 시간 설정 모달(1:15402)이 같은 짜임이라 같이 쓴다
//   두 곳 모두 저장된 시간(GET /api/owner/center-hours 의 type CONSULTATION, OPERATION)으로 시작한다 (toOwnerHours)
//   initialOwnerHours 는 받기 전 요일 줄 자리(요일 이름)에 쓰는 Figma 값이다

// 공휴일 줄. 다른 요일 줄과 떨어져 아래에 따로 그린다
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

// API 요일별 시간(서버가 월 ~ 일, 공휴일 순서로 준다)을 화면 줄 값으로 바꾼다
export const toOwnerHours = (centerHours) => centerHours.map(hour => ({
    key: hour.day,
    label: FormatWeekday[hour.day],
    start: hour.start_time,
    end: hour.end_time,
    isClosed: hour.is_closed === 1,
}));

// 8줄 모두 시작, 끝 시각이 서버가 받는 HH:MM 인지 (휴무 줄도 보낸다). 다 쓰기 전(9, 09:3)에는 저장 버튼을 막는다
export const isOwnerHoursFilled = (hours) => hours.every(day => Regex.HOUR_MINUTE.test(day.start) && Regex.HOUR_MINUTE_END.test(day.end));

// 화면 줄 값을 저장 요청(PATCH /api/owner/center-hours 의 hours)으로 바꾼다. 휴무는 서버 boolean 규칙과 같은 1, 0 으로 보낸다
export const toCenterHoursParams = (hours) => hours.map(day => ({
    day: day.key,
    start_time: day.start,
    end_time: day.end,
    is_closed: day.isClosed ? 1 : 0,
}));
