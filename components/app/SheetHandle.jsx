export default function SheetHandle({onClose, className = 'top-0'}) {
    return (
        <div className={`pointer-events-none absolute inset-x-0 flex justify-center ${className}`}>
            <button type="button" onClick={onClose} aria-label="닫기" className="pointer-events-auto flex h-[24px] w-[64px] cursor-pointer items-start justify-center pt-[10px]">
                <span className="h-[4px] w-[38px] rounded-[var(--prot-shared-cornerradius-4,4px)] bg-[var(--prot-color-supporting-0f172a-alpha-13)] dark:bg-[var(--prot-dark-text-primary)]"/>
            </button>
        </div>
    );
}
