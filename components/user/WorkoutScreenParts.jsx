import BackButton from "@/components/app/BackButton";

export const workoutMainClassName = 'px-[20px] pb-[calc(92px+env(safe-area-inset-bottom))]';

export const inverseTextClassName = 'text-[color:var(--prot-color-text-inverse)]';

export const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export const titleSmallClassName = 'text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)]';

export const labelClassName = 'text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

export const outlinedCardClassName = 'border border-[#e8e8e8] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

export const workoutPrimaryButtonClassName = `flex h-[52px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-bold whitespace-nowrap text-[color:var(--prot-color-surface-default)] disabled:cursor-default dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] ${labelClassName}`;

export function WorkoutScreenHeader({title, fallbackHref}) {
    return (
        <header className="grid grid-cols-[22px_minmax(0,1fr)_22px] items-center gap-x-[12px] px-[20px] pt-[11px]">
            <BackButton fallbackHref={fallbackHref}/>
            <h1 className={`text-center font-bold whitespace-nowrap ${titleSmallClassName} ${primaryTextClassName}`}>{title}</h1>
        </header>
    );
}
