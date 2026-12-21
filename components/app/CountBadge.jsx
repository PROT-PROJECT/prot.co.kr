export const countBadgeShapeClassName = 'h-[18.004px] min-w-[18.004px] flex-none rounded-[138.068px]';

export default function CountBadge({count, className = ''}) {
    return (
        <span className={`flex items-center justify-center bg-[var(--prot-color-brand-primary)] px-[5.002px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)] ${countBadgeShapeClassName} ${className}`}>
            {count}
        </span>
    );
}
