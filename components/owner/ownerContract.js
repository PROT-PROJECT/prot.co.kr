import {formatDate, formatNumber} from "@/lib/util/utils";

// 지점별 계약 조건(GET /api/owner/subscription/contract, /api/admin/centers/{id}/contract)의 글자. 대표 웹 요금 결제와 관리자 센터 계약이 같이 쓴다
// 날짜와 금액은 서버가 계산해 준다. 금액은 amount(부가세 포함), supply_amount(부가세 별도)다

export const contractPhaseLabels = {free: '무상 이용', discount: '할인', regular: '정가'};

// 오늘이 속한 구간. 이용 시작 전이면 null
export const getContractPhase = contract => {
    const today = formatDate(new Date());

    return contract.phases.find(phase => phase.started_on <= today && (phase.ended_on === null || today <= phase.ended_on)) ?? null;
};

export const getPhaseStatusText = phase => (phase === null ? '이용 시작 전' : `${contractPhaseLabels[phase.type]} 적용 중`);

// '2027.01.31 ~ 2027.02.27 0원', '2027.04.30부터 월 77,000원(부가세 포함)'
export const getPhaseText = ({started_on: startedOn, ended_on: endedOn, amount}) => (
    `${formatDate(startedOn, '.')}${endedOn === null ? '부터' : ` ~ ${formatDate(endedOn, '.')}`} ${amount === 0 ? '0원' : `월 ${formatNumber(amount)}원(부가세 포함)`}`
);
