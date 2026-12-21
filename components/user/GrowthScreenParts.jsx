import BackButton from "@/components/app/BackButton";
import {fixedBottomClassName} from "@/components/app/commonClassNames";

export const growthScreenClassName = 'min-h-dvh bg-[#faf8f6] dark:bg-[var(--prot-dark-background-main)]';

export const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export const secondaryTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

export const growthCardClassName = 'border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

export const growthBottomBarClassName = `${fixedBottomClassName} bg-[#faf8f6] px-[20px] pt-[12px] dark:bg-[var(--prot-dark-background-main)]`;

export const growthBottomButtonClassName = 'flex h-[52px] w-full cursor-pointer items-center justify-center bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-inverse)] disabled:cursor-default disabled:opacity-40 dark:text-[#171717]';

export function GrowthScreenHeader({title, titleClassName, action = null, fallbackHref, paddingTopClassName}) {
    return (
        <header className={`grid grid-cols-[22px_minmax(0,1fr)_22px] items-center gap-x-[12px] px-[21px] ${paddingTopClassName}`}>
            <BackButton fallbackHref={fallbackHref}/>
            <h1 className={`text-center whitespace-nowrap ${titleClassName}`}>{title}</h1>
            {action}
        </header>
    );
}
