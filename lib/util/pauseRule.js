// 상품의 휴회 조건을 한 줄로 만든다. 허용하지 않으면 빈 문자열
export const formatPauseRule = rule => {
    if (!rule || rule.is_allowed !== 1) return '';

    const count = rule.count === null ? '횟수 제한 없음' : `${rule.count}회`;
    const maxDays = rule.max_days === null ? '1회 일수 제한 없음' : `1회 최대 ${rule.max_days}일`;
    const totalDays = rule.total_days === null ? '누적 제한 없음' : `누적 ${rule.total_days}일`;

    return `휴회 ${count} · ${maxDays} · ${totalDays}`;
};
