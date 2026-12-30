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

// 결제, 신청 전에 보여 주는 상품 기간. 앱에서 고른 PT 는 트레이너가 승인한 날이 1일 차다
export const formatPtPeriodNotice = product => !isMonthlyProduct(product) && product.valid_days === 0
    ? '이용 기간이 없는 PT예요.'
    : `이용 기간은 트레이너가 승인한 날부터 ${formatPtPeriod(product)}이에요.`;

// 일수 상품에 넣을 수 있는 가장 긴 기간 (서버 검사와 같다)
export const PT_VALID_DAYS_MAX = 3650;
