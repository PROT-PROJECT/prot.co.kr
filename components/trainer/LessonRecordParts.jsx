import Img from "@/components/Img";
import BackButton from "@/components/app/BackButton";
import {disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName} from "@/components/app/commonClassNames";
import {bodySmallClassName, captionClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";

export {bodySmallClassName, captionClassName, primaryTextClassName};

export const secondaryTextClassName = 'text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export const parseLessonIds = (value) => (value ? value.split(',').filter(Boolean).map(Number) : []);

export const brandChipClassName = 'flex-none rounded-[6px] bg-[var(--prot-color-surface-brand-subtle)] px-[8px] py-[3px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-brand-primary)]';

export const titleSmallClassName = 'text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)]';

export {labelClassName};

export const recordContentClassName = 'mt-[24px] flex flex-col px-[20px] pb-[136px]';

export const recordCardClassName = 'rounded-[16px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] p-[16px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

export const quietButtonClassName = `relative flex h-[36px] flex-none cursor-pointer items-center justify-center rounded-[12px] px-[8px] font-semibold whitespace-nowrap touch-target text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] disabled:cursor-default dark:text-[color:var(--prot-dark-text-primary)]`;

export const recordPrimaryButtonClassName = `flex h-[52px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[115.327px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] disabled:cursor-default dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none ${labelClassName}`;

export const recordDisabledButtonClassName = `h-[52px] min-w-0 flex-1 ${disabledPrimaryButtonClassName} ${labelClassName}`;

export const recordSecondaryButtonClassName = `flex h-[52px] flex-none cursor-pointer items-center justify-center rounded-[115.327px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[9px] text-center font-semibold whitespace-nowrap text-[color:var(--prot-color-text-primary)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] ${labelClassName}`;

export function LessonRecordHeader({title, fallbackHref}) {
    return (
        <header className="relative pt-[15px] pl-[19px]">
            <BackButton fallbackHref={fallbackHref}/>
            <h1 className={`pointer-events-none absolute inset-x-0 top-[12px] text-center font-bold whitespace-nowrap ${titleSmallClassName} ${primaryTextClassName}`}>{title}</h1>
        </header>
    );
}

export function LessonRecordBottomBar({notice = null, children}) {
    return (
        <div className={`${fixedBottomClassName} z-10 flex flex-col items-center gap-[10px] border-t border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] px-[20px] pt-[10px] pb-[calc(25px+env(safe-area-inset-bottom))] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]`}>
            {notice !== null && <p className={`max-w-full truncate text-center font-medium ${captionClassName} ${secondaryTextClassName}`}>{notice}</p>}
            <div className="flex w-full items-start gap-[8px]">{children}</div>
        </div>
    );
}

export function LessonRecordCheckbox({isChecked}) {
    if (isChecked) return <Img className="flex-none" src="/images/trainer-lesson-records/icon_checkbox_checked.svg" width={20} height={20} alt=""/>;

    return <span className="size-[20px] flex-none rounded-[20px] border border-[var(--prot-color-supporting-0f172a-alpha-15)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]"/>;
}

export function LessonRecordIntro({title, description}) {
    return (
        <div className="flex flex-col gap-[6px]">
            <h2 className={`font-bold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{title}</h2>
            <p className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{description}</p>
        </div>
    );
}
