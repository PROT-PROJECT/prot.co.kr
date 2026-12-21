import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelClassName} from "@/components/app/commonClassNames";

export const cardClassName = 'rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

export const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export const brandTextClassName = 'text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]';

export const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

export const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

export const headerTitleClassName = 'whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)]';

export const floatingButtonBarClassName = 'pointer-events-none fixed inset-x-0 bottom-0 mx-auto flex max-w-[var(--app-max-width)] justify-end pr-[20px] pb-[calc(101px+env(safe-area-inset-bottom))]';

export const floatingButtonClassName = 'pointer-events-auto flex size-[48px] cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-48,48px)] bg-[var(--prot-color-brand-primary)] p-[11.368px] dark:bg-[var(--prot-dark-brand-primary)] dark:drop-shadow-none';

export const purposeChipClassName = `flex min-h-[40.31px] min-w-[44px] max-w-full items-center justify-center rounded-[115.327px] border-[1.153px] border-[var(--prot-color-supporting-eeeff0)] bg-[var(--prot-color-surface-default)] px-[8px] py-[9px] font-semibold text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] ${primaryTextClassName}`;

export const badgeChipClassName = 'flex h-[33px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-100,100px)] border px-[7px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

export const selectedBadgeChipClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';

export const otherBadgeChipClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

export const textareaFieldClassName = `block min-h-[62px] w-full resize-none rounded-[18px] border bg-[var(--prot-color-surface-default)] p-[16px] font-normal outline-none field-sizing-content text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${primaryTextClassName} placeholder:text-[color:var(--prot-light-text-tertiary)] dark:bg-[var(--prot-dark-surface-elevated)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`;

export const inputSheetPanelClassName = 'flex flex-col items-center gap-[16px] overflow-y-auto overscroll-contain rounded-t-[24px] bg-[var(--prot-color-surface-default)] px-[20px] pt-[32px] pb-[calc(24px+env(safe-area-inset-bottom))] dark:bg-[var(--prot-dark-background-main)]';
export const inputSheetTitleClassName = `font-semibold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`;
export const inputSheetDescriptionClassName = `font-normal ${bodySmallClassName} text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`;
const inputSheetActionLabelClassName = `font-semibold whitespace-nowrap ${labelClassName}`;
export const inputSheetCancelButtonClassName = `flex min-h-[48px] min-w-[90px] flex-none cursor-pointer items-center justify-center rounded-[12px] bg-[var(--prot-color-surface-canvas)] px-[16px] dark:bg-[var(--prot-dark-surface-elevated)] ${inputSheetActionLabelClassName} ${primaryTextClassName}`;
export const inputSheetSubmitButtonClassName = `flex min-h-[48px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[12px] bg-[var(--prot-color-brand-primary)] px-[16px] text-[color:var(--prot-color-surface-default)] disabled:cursor-default disabled:bg-[var(--prot-color-supporting-e6e8ec)] disabled:text-[#7a7a7a] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:disabled:bg-[#333] dark:disabled:text-[#999] ${inputSheetActionLabelClassName}`;

export const characterCountClassName = `text-right font-normal ${captionClassName} ${secondaryTextClassName}`;

export const textareaBorderClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] focus:border-[rgba(245,67,54,0.4)] dark:border-[var(--prot-dark-surface-selected)] dark:focus:border-[rgba(245,67,54,0.4)]';

export const libraryButtonClassName = 'mt-[8px] flex h-[46.67px] w-full items-center justify-center rounded-[12px] border border-dashed border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] px-[8px] font-bold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

export const nextButtonClassName = `flex h-[48px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-semibold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.15)] disabled:cursor-default dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none ${labelClassName}`;

export const disabledNextButtonClassName = `h-[48px] min-w-0 flex-1 ${disabledPrimaryButtonClassName} ${labelClassName}`;

export const exerciseBottomBarClassName = `flex items-start gap-[8px] px-[20px] pt-[14px] pb-[calc(24px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`;

export const previousButtonClassName = `flex h-[48px] w-[132.24px] flex-none cursor-pointer items-center justify-center rounded-[100px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[8px] text-center font-semibold whitespace-nowrap text-[color:var(--prot-color-text-muted-contrast)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] ${labelClassName}`;
