import {bodySmallClassName, errorBorderClassName, errorTextClassName, primaryTextClassName, secondaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";

export const authLabelClassName = `block font-bold ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`;

const authInputBorderColorClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-control)]';

const authInputShapeClassName = 'h-[46px] w-full min-w-0 rounded-[12px] border bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

export const authInputBoxClassName = `${authInputShapeClassName} ${authInputBorderColorClassName}`;

export const authInputTextClassName = 'min-w-0 text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] font-medium text-[color:var(--prot-color-text-primary)] outline-none dark:text-[color:var(--prot-dark-text-primary)]';

export const authInputClassName = `${authInputBoxClassName} ${authInputTextClassName} pr-[15.66px] pl-[15.67px]`;

export const authInvalidInputClassName = `${authInputShapeClassName} ${errorBorderClassName} ${authInputTextClassName} pr-[15.66px] pl-[15.67px]`;

export const authSubmitClassName = 'flex h-[52px] w-full cursor-pointer items-center justify-center rounded-[14px] border border-transparent bg-[var(--prot-color-brand-primary)] px-[8px] text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] font-bold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_4px_6px_rgba(106,106,106,0.2)] outline-none focus-visible:border-[rgba(245,67,54,0.4)] focus-visible:drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] disabled:cursor-default disabled:bg-[var(--prot-color-supporting-e6e8ec)] disabled:text-[#7a7a7a] disabled:drop-shadow-none dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none dark:focus-visible:drop-shadow-none dark:disabled:bg-[#333] dark:disabled:text-[#999]';

export const authTitleClassName = `text-[length:var(--prot-display-fontsize)] leading-[var(--prot-display-lineheight)] font-extrabold ${primaryTextClassName}`;

export const authSignUpTitleClassName = `text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] font-extrabold ${primaryTextClassName}`;

export const authDescriptionClassName = `font-normal ${bodySmallClassName} ${secondaryTextClassName}`;

export const authHintClassName = `font-normal ${bodySmallClassName} ${tertiaryTextClassName}`;

export const authErrorClassName = `font-normal ${bodySmallClassName} ${errorTextClassName}`;

export const authButtonLabelClassName = 'text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] whitespace-nowrap';
