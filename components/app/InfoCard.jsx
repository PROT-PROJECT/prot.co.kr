const borderClassNames = {
    signUp: 'border-[var(--prot-color-brand-primary-alpha-4)]',
    signIn: 'border-[var(--prot-color-brand-primary-alpha-13)]',
};

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

export default function InfoCard({children, variant = 'signUp', className = ''}) {
    return (
        <div className={`flex items-start gap-[8px] rounded-[12px] border ${borderClassNames[variant]} bg-[var(--prot-color-surface-canvas)] px-[13.667px] py-[9.667px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)] ${className}`}>
            <span className="flex h-[17px] w-[16px] flex-none pt-px">
                <span className="flex size-[16px] items-center justify-center rounded-[16px] bg-[var(--prot-color-brand-primary)] font-extrabold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]">i</span>
            </span>
            <p className={`min-w-0 flex-1 pr-[7.1px] font-normal ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>
                {children}
            </p>
        </div>
    );
}
