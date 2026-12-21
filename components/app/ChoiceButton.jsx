const choiceClassName = 'flex h-[48px] min-w-0 cursor-pointer items-center justify-center rounded-[14px] border px-[8px] text-center whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

const selectedChoiceClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] font-semibold text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

const otherChoiceClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function ChoiceButton({isSelected, onSelect, className = choiceClassName, otherClassName = otherChoiceClassName, role = 'radio', children}) {
    return (
        <button type="button" role={role} aria-checked={isSelected} onClick={onSelect} className={`${className} ${isSelected ? selectedChoiceClassName : otherClassName}`}>
            {children}
        </button>
    );
}
