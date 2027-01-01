// 휴회 화면들이 같이 쓰는 날짜, 한도 글자
export const todayText = () => new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Seoul'}).format(new Date());

export const addDays = (date, days) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10);

export const countDays = (startedOn, endedOn) => Math.round((Date.parse(endedOn) - Date.parse(startedOn)) / 86400000) + 1;

// 05.14
export const shortDate = date => `${date.slice(5, 7)}.${date.slice(8, 10)}`;

// 05.14. 기준 날짜와 해가 다르면 2028.01.03
export const dateAgainst = (date, base) => (date.slice(0, 4) === base.slice(0, 4) ? shortDate(date) : date.slice(0, 10).replaceAll('-', '.'));

// 05.14 → 05.24. 해가 바뀌면 2027.12.24 → 2028.01.03
export const dateChange = (from, to) => `${dateAgainst(from, to)} → ${dateAgainst(to, from)}`;

// 5월 14일
export const monthDay = date => `${Number(date.slice(5, 7))}월 ${Number(date.slice(8, 10))}일`;

export const kindLabel = kind => (kind === 'membership' ? '회원권' : 'PT');

// 한 번에 쉴 수 있는 최대 일수. null 은 제한 없음
export const getMaxDays = limits => {
    const days = limits.flatMap(limit => [limit.max_days, limit.remaining_days]).filter(value => value !== null);

    return days.length === 0 ? null : Math.min(...days);
};

export const isBlocked = limit => limit.is_allowed !== 1 || limit.remaining_count === 0 || limit.remaining_days === 0;

export const countLabel = limit => (limit.remaining_count === null ? '횟수 제한 없음' : `${limit.remaining_count}회`);

export const daysLabel = days => (days === null ? '제한 없음' : `${days}일`);
