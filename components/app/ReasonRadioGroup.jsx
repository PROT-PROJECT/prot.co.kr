'use client';

/*
 * 사유를 하나 고르는 라디오 줄 묶음 (회원 탈퇴 사유 WithdrawForm, 대화 신고 사유 ConversationReport). 바탕은 PROT / Card (Kind=Content 59)다
 * 고른 모습은 Figma 에 없어(빈 원만 있다) 트레이너앱 소속 센터 시트(ProfileCenterSheet)의 라디오처럼 테두리를 brand primary 로 바꾸고 안쪽에 점을 그린다 (사용자 지시 11-25, 정해야할것 확정된 것 연동-32 일부)
 * 사유 문구는 길어지면 줄을 바꾼다
 */

const radioClassName = 'relative size-[20px] flex-none rounded-[20px] border bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]';
const selectedRadioClassName = 'border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]';
const otherRadioClassName = 'border-[var(--prot-color-border-control)] dark:border-[var(--prot-dark-border-control)]';

// labels: 사유 값마다의 문구 (enums 의 Format 이름표. 적힌 순서대로 보여준다), value: 고른 사유 (고르기 전이면 null), onChange: 사유를 고르면 그 값으로 부른다
// className: 줄 간격과 위 여백, optionClassName: 줄의 누르는 영역 (이웃 줄과 겹치지 않게 줄 간격의 반씩 넓힌다)
// 묶음 이름은 ariaLabel 이나 labelledBy(제목 요소의 id) 중 하나로 준다
export default function ReasonRadioGroup({labels, value, onChange, className, optionClassName, ariaLabel, labelledBy}) {
    return (
        <div role="radiogroup" aria-label={ariaLabel} aria-labelledby={labelledBy} className={`flex flex-col rounded-[12px] bg-[var(--prot-color-supporting-f7f7f7)] px-[14px] py-[18px] dark:bg-[var(--prot-dark-background-secondary)] ${className}`}>
            {Object.entries(labels).map(([reason, label]) => {
                const isSelected = reason === value;

                return (
                    <button key={reason} type="button" role="radio" aria-checked={isSelected} onClick={() => onChange(reason)} className={`relative flex w-full cursor-pointer items-center gap-[10px] text-left before:absolute before:inset-x-0 ${optionClassName}`}>
                        <span className={`${radioClassName} ${isSelected ? selectedRadioClassName : otherRadioClassName}`}>
                            {isSelected && <span className="absolute top-1/2 left-1/2 size-[10px] -translate-x-1/2 -translate-y-1/2 rounded-[5px] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>}
                        </span>
                        <span className="min-w-0 font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{label}</span>
                    </button>
                );
            })}
        </div>
    );
}
