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
