import ThemeImg from "@/components/ThemeImg";
import {bodySmallClassName, primaryTextClassName} from "@/components/owner/ownerClassNames";

export default function OwnerSearchForm({label, searchTerm, onWordChange, onSubmit, maxLength, className = ''}) {
    return (
        <form role="search" onSubmit={onSubmit} className={`flex h-[34px] w-[240px] min-w-0 shrink items-center rounded-[var(--prot-shared-cornerradius-9,9px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[11.67px] pl-[11.66px] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] ${className}`}>
            <ThemeImg className="size-[18px] flex-none" src="/images/owner-nav/icon_search.svg" darkSrc="/images/owner-nav/icon_search_dark.svg" width={18} height={18} alt=""/>
            <input
                type="text"
                name="word"
                autoComplete="off"
                enterKeyHint="search"
                aria-label={label}
                placeholder={label}
                maxLength={maxLength}
                value={searchTerm}
                onChange={onWordChange}
                className={`ml-[8px] h-[17.33px] min-w-0 flex-1 bg-transparent px-[2px] font-normal outline-none ${bodySmallClassName} ${primaryTextClassName} placeholder:text-[color:var(--prot-color-text-muted-contrast)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`}
            />
        </form>
    );
}
