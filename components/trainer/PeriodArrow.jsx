// 달력의 이전, 다음 버튼
export default function PeriodArrow({label, isNext = false, onClick}) {
    return (
        <button type="button" aria-label={label} onClick={onClick} className="flex size-[32px] flex-none cursor-pointer items-center justify-center text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={isNext ? 'rotate-180' : ''}>
                <path d="M15 5l-7 7 7 7"/>
            </svg>
        </button>
    );
}
