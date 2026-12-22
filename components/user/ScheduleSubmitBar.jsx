import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";

// 화면 아래 고정 띠의 고른 일시 요약, 가격과 주 버튼. 예약(일정)_회원(1:8162)의 예약하기와 상담신청_회원(1:6850)의 문의하기가 같은 Figma 띠를 쓴다
// 누를 수 없을 때 버튼 모습은 PROT / Button 의 Disabled 변형을 따른다

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

// 키보드 초점은 PROT / Button (Primary, Large) 세트의 Focus 모습(붉은 40% 1px 테두리)이다
// 투명 테두리를 두면 크롬이 띠의 요약 글자를 흑백 안티앨리어싱으로 그려서, 테두리 대신 안쪽 1px 외곽선으로 그린다
const buttonClassName = `mt-[9.33px] h-[52px] w-full outline-none focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-solid focus-visible:outline-[rgba(245,67,54,0.4)] ${labelClassName}`;

// summary: 고른 일시 문구, price: 가격 문구, canSubmit: 버튼을 누를 수 있는지, onSubmit: 버튼을 눌렀을 때, children: 버튼 글자
// 나머지(aria-haspopup 등)는 버튼에 그대로 넘긴다
export default function ScheduleSubmitBar({summary, price, canSubmit, onSubmit, children, ...buttonProps}) {
    return (
        // Figma 는 본문을 띠 16px 위에서 잘리는 안쪽 스크롤로 그려서 본문이 띠 뒤로 지나가지 않는다. 문서 스크롤에서도 같게 띠와 그 위 16px 에 화면 바탕색을 깔아 지나가는 본문을 가린다
        <div className={`${fixedBottomClassName} ${bottomFadeClassName} bg-[var(--prot-color-supporting-fcfcfc)] px-[20px] pt-[9.34px] pb-[calc(24px+env(safe-area-inset-bottom))]`}>
            <div className="absolute inset-x-0 bottom-full h-[16px] bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-main)]"/>
            <div className={`flex h-[20px] items-start justify-between gap-[12px] px-[10px] ${bodySmallClassName}`}>
                <p className="min-w-0 truncate font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{summary}</p>
                <p className="relative top-[0.33px] flex-none font-bold whitespace-nowrap text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">{price}</p>
            </div>
            <button type="button" disabled={!canSubmit} onClick={onSubmit} className={`${buttonClassName} ${canSubmit ? primaryButtonClassName : disabledPrimaryButtonClassName}`} {...buttonProps}>
                {children}
            </button>
        </div>
    );
}
