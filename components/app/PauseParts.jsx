// 휴회 화면과 대표 휴회 모달의 상자, 줄 (Figma '이용권 휴회', '휴회 / ...' 프레임)
export function PauseBox({title, children}) {
    return (
        <section className="rounded-[18px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] px-[16px] py-[14px] dark:border-[var(--prot-dark-border-default)]">
            {title && <h3 className="mb-[8px] font-extrabold">{title}</h3>}
            {children}
        </section>
    );
}

export function PauseRow({label, value, isAccent = false}) {
    return (
        <p className="flex items-start justify-between gap-[12px] py-[3px]">
            <span className="min-w-0 text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{label}</span>
            <span className={`flex-none font-bold ${isAccent ? 'text-[#E25241]' : ''}`}>{value}</span>
        </p>
    );
}
