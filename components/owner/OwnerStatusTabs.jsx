import {labelSmallClassName, secondaryTextClassName, selectedTabClassName} from "@/components/owner/ownerClassNames";

export default function OwnerStatusTabs({label, tabs, selectedKey, onSelect, className, tabClassName}) {
    return (
        <div role="tablist" aria-label={label} className={`flex flex-none rounded-[var(--prot-shared-cornerradius-10,10px)] bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)] ${className}`}>
            {tabs.map(tab => {
                const isSelected = tab.key === selectedKey;
                return (
                    <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => onSelect(tab.key)}
                        className={`flex h-[27.33px] cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-7,7px)] whitespace-nowrap font-semibold ${labelSmallClassName} ${tabClassName} ${isSelected ? selectedTabClassName : secondaryTextClassName}`}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
}
