import ThemeImg from "@/components/ThemeImg";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

export const stateModalPanelClassName = 'flex flex-col items-center gap-[16px] rounded-[var(--prot-shared-cornerradius-24,24px)] bg-[var(--prot-color-surface-default)] p-[24px] drop-shadow-[0px_20px_25px_rgba(23,23,23,0.18)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none';

export const dialogPanelClassName = 'flex flex-col gap-[16px] rounded-[var(--prot-shared-cornerradius-22,22px)] bg-[var(--prot-color-surface-default)] p-[24px] drop-shadow-[0px_20px_25px_rgba(23,23,23,0.18)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none';

export const dialogTitleClassName = 'font-semibold break-keep text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export const stateModalTitleClassName = 'w-full text-center font-semibold break-keep text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export const stateModalDescriptionClassName = `w-full text-center font-normal break-keep ${bodySmallClassName} ${secondaryTextClassName}`;

export function StateModalHeading({titleId, title, children, gapClassName = 'gap-[6px]'}) {
    return (
        <div className={`flex w-full flex-col ${gapClassName}`}>
            <h2 id={titleId} className={stateModalTitleClassName}>{title}</h2>
            <p className={stateModalDescriptionClassName}>{children}</p>
        </div>
    );
}

export const modalButtonClassName = 'flex h-[48px] min-w-0 cursor-pointer items-center justify-center rounded-[100px] px-[8px] text-center whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

export const modalButtonRowClassName = 'grid w-full grid-cols-[145.67fr_144.33fr] gap-[8px]';

export const stateModalButtonRowClassName = 'grid w-full grid-cols-[144fr_142fr] gap-[8px]';

export const modalBrandButtonClassName = 'bg-[var(--prot-color-brand-primary)] font-bold text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

export const modalPrimaryButtonClassName = 'bg-[var(--prot-color-brand-primary)] font-semibold text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

export function DoneCheckBadge() {
    return (
        <span className="flex size-[72px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-72,72px)] bg-[linear-gradient(135deg,rgb(245,67,54)_0%,rgb(214,44,32)_100%)] drop-shadow-[0px_12px_14px_rgba(245,67,54,0.33)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)] dark:drop-shadow-none">
            <ThemeImg className="flex-none" src="/images/app-common/icon_check_circle.svg" darkSrc="/images/app-common/icon_check_circle_dark.svg" width={36} height={36} alt=""/>
        </span>
    );
}

export function InitialInfoCard({initial, title, description}) {
    return (
        <div className="flex h-[67.33px] w-full items-start rounded-[var(--prot-shared-cornerradius-14,14px)] border border-[var(--prot-color-brand-primary-alpha-13)] bg-[var(--prot-color-surface-canvas)] px-[15.67px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]">
            <span className="mt-[13.66px] flex size-[38px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-19,19px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]">
                <span className="text-center font-extrabold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-background-main)]">{initial}</span>
            </span>
            <span className="mt-[15px] ml-[10px] flex min-w-0 flex-1 flex-col gap-[3px]">
                <span className={`truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{title}</span>
                <span className={`truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{description}</span>
            </span>
        </div>
    );
}
