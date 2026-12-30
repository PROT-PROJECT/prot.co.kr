'use client';

// PT 상품의 '기간 있음 / 기간 없음' 고르기 (Figma 에 없다)
const optionClassName = 'flex h-[40px] flex-1 cursor-pointer items-center justify-center rounded-[17.168px] border-[1.717px] font-semibold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const selectedClassName = 'border-[var(--prot-color-brand-primary)] text-[color:var(--prot-light-brand-cta-accessible)] dark:border-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const otherClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-13)] text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-border-control)] dark:text-[color:var(--prot-dark-text-secondary)]';

export default function PtPeriodChoice({hasPeriod, onChange}) {
    return (
        <div role="radiogroup" aria-label="이용 기간" className="flex gap-[8px]">
            {[['기간 있음', true], ['기간 없음', false]].map(([label, value]) => (
                <button key={label} type="button" role="radio" aria-checked={hasPeriod === value} onClick={() => onChange(value)} className={`${optionClassName} ${hasPeriod === value ? selectedClassName : otherClassName}`}>{label}</button>
            ))}
        </div>
    );
}
