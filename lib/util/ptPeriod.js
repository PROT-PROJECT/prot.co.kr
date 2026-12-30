// PT 상품, 이용권의 기간 표시. 상품의 valid_days 는 null 이면 개월 상품, 0 이면 기간 없음, N 이면 N일이다
// 기간 없는 이용권은 서버가 만료일 9999-12-31 로 내려 준다

export const PT_ENTRY_NOTICE = 'PT 수업은 수업받는 지점의 시설 회원권이 있어야 입장할 수 있어요.';

export const hasNoEnd = expiredOn => String(expiredOn).startsWith('9999');

// 개월 상품(valid_days 를 내려 주지 않는 예전 서버 포함)인지
export const isMonthlyProduct = product => (product.valid_days ?? null) === null;

export const formatPtPeriod = product => {
    if (isMonthlyProduct(product)) return `${product.valid_months}개월`;
    return product.valid_days === 0 ? '기간 없음' : `${product.valid_days}일`;
};
