'use client';

const chipClassName = 'flex h-[40px] flex-none cursor-pointer items-center justify-center rounded-[100px] border px-[13px] font-semibold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const selectedChipClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';

const otherChipClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function TrainerCategoryChips({categories, selectedCategoryKeys, onSelect}) {
    return (
        <div className="mt-[14px] flex flex-wrap items-center gap-x-[7px] gap-y-[8px] px-[20px]">
            {categories.map(category => {
                const isSelected = selectedCategoryKeys.includes(category.key);

                return (
                    <button key={category.key} type="button" aria-pressed={isSelected} onClick={() => onSelect(category.key)} className={`${chipClassName} ${isSelected ? selectedChipClassName : otherChipClassName}`}>
                        {category.label}
                    </button>
                );
            })}
        </div>
    );
}
