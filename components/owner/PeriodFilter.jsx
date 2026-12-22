import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";

// 기간 선택 버튼 두 개의 모양과 안쪽. Figma PROT / Date Picker (Kind=Date range) 와 PROT / Controls (Kind=Select period) 인스턴스
// 대시보드(1:88), 회원 상담 신청 내역(1:730) 오른쪽 위에 나온다. 누르면 펼치는 기간 목록과 달력은 PeriodRangeFilter 가 그린다
// 기간 목록 버튼(고른 기간 이름)은 Figma 수정본이 PROT / Controls (Kind=Select period) 를 글자 Label small SemiBold(12px), 높이 38px, 양옆 여백 12.5px, 글자와 화살표 사이 8px 로 바꿨다 (12-10 대조)
//   고를 값이 바뀔 수 있어 폭은 글자를 따른다. 기간 버튼(Date Picker)은 그대로 Label(14px)이다

// 기간 버튼 공통 모양 (테두리, 바탕, 글자색). 결제 내역 위쪽 기간 버튼(PaymentSummarySection)도 같이 쓴다
export const periodButtonBaseClassName = 'flex cursor-pointer items-center rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold whitespace-nowrap text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

// 기간 버튼 (PROT / Date Picker)
export const dateRangeButtonClassName = `${periodButtonBaseClassName} h-[36px] w-[223.66px] gap-[8px] pr-[11.67px] pl-[11.67px] text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]`;

// 기간 목록 버튼 (PROT / Controls Kind=Select period)
export const periodListButtonClassName = `${periodButtonBaseClassName} h-[38px] gap-[8px] px-[12.5px] text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]`;

const chevronIcon = <ThemeImg className="size-[14px] flex-none" src="/images/owner-common/icon_chevron_down.svg" darkSrc="/images/owner-common/icon_chevron_down_dark.svg" width={14} height={14} alt=""/>;

// 기간 버튼 안쪽. dateRangeLabel: 기간 (2026.05.01 - 2026.05.20). 받기 전이면 null
export function DateRangeButtonContent({dateRangeLabel}) {
    return (
        <>
            <ThemeImg className="size-[16px] flex-none" src="/images/owner-common/icon_calendar.svg" darkSrc="/images/owner-common/icon_calendar_dark.svg" width={16} height={16} alt=""/>
            {/* Figma 는 글자를 가운데보다 0.67px 위에 둔다. 기간을 받기 전(null)에는 글자 자리에 스켈레톤을 둔다 */}
            {dateRangeLabel === null
                ? <span className="flex-1"><Skeleton as="span" className="block h-[14px] w-[150px] rounded-[4px]"/></span>
                : <span className="mb-[1.34px] flex-1 text-left">{dateRangeLabel}</span>}
            {chevronIcon}
        </>
    );
}

// 기간 목록 버튼 안쪽. periodLabel: 기간 목록에서 고른 값 (최근 30일)
export function PeriodListButtonContent({periodLabel}) {
    return (
        <>
            <span>{periodLabel}</span>
            {chevronIcon}
        </>
    );
}
