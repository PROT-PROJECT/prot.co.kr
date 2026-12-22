// 관리자 표의 체크박스. 대표 웹 표 체크박스(tableCheckboxClassName, 16px 네모)에 시안 A 의 고른 모습(붉은 바탕과 흰 체크)을 더했다
// 고른 모습의 붉은 바탕은 대표 웹 표 고르기 칸(tableCheckboxCheckedClassName)과 같은 brand primary 다 (추가, 저장 버튼 바탕을 대표 웹 색으로 바꾼 사용자 결정 12-10 에 맞춤)
// 실제 입력은 화면에 보이지 않는 checkbox 가 맡고, 보이는 네모는 그 상태를 따라 그린다
// label: 체크박스 이름, checked, onChange: 고를 때 (event 를 넘긴다), className: 자리
export default function AdminCheckbox({label, checked, onChange, className = ''}) {
    return (
        <label className={`relative flex size-[16px] flex-none cursor-pointer ${className}`} onClick={event => event.stopPropagation()}>
            <input type="checkbox" aria-label={label} checked={checked} onChange={onChange} className="peer sr-only"/>
            <span aria-hidden="true" className="flex size-[16px] items-center justify-center rounded-[4px] border border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] peer-checked:border-[var(--prot-color-brand-primary)] peer-checked:bg-[var(--prot-color-brand-primary)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-border-control)] dark:bg-transparent dark:peer-checked:border-[var(--prot-dark-brand-primary)] dark:peer-checked:bg-[var(--prot-dark-brand-primary)] [&>svg]:invisible peer-checked:[&>svg]:visible">
                <svg viewBox="0 0 12 12" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-[10px]">
                    <path d="M2.5 6.2 5 8.5l4.5-5"/>
                </svg>
            </span>
        </label>
    );
}
