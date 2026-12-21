import {
    borderColorClassName,
    captionClassName,
    errorBorderClassName,
    labelClassName,
    labelSmallClassName,
    primaryTextClassName,
    secondaryTextClassName,
    surfaceClassName,
    tertiaryTextClassName,
} from "@/components/owner/ownerClassNames";

export const adminFieldLabelClassName = `flex items-baseline gap-[6px] font-bold whitespace-nowrap ${labelClassName} ${secondaryTextClassName}`;

export const adminFieldHintClassName = `font-normal ${captionClassName} ${tertiaryTextClassName}`;

export const adminFieldErrorClassName = `font-normal ${captionClassName} text-[color:var(--prot-color-border-error)] dark:text-[color:var(--prot-dark-feedback-error)]`;

const adminInputShapeClassName = `w-full min-w-0 rounded-[14px] border font-semibold outline-none ${labelClassName} ${primaryTextClassName} placeholder:font-normal placeholder:text-[color:var(--prot-color-supporting-757575)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`;

const adminInputBorderColorClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-13)] dark:border-[var(--prot-dark-border-control)]';

const adminInputSurfaceClassName = 'bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

export const adminInputClassName = `h-[44px] px-[14px] ${adminInputShapeClassName} ${adminInputBorderColorClassName} ${adminInputSurfaceClassName}`;

export const adminInvalidInputClassName = `h-[44px] px-[14px] ${adminInputShapeClassName} ${errorBorderClassName} ${adminInputSurfaceClassName}`;

export const adminTextareaClassName = `block h-[120px] resize-none overflow-y-auto px-[14px] py-[12px] ${adminInputShapeClassName} ${adminInputBorderColorClassName} ${adminInputSurfaceClassName}`;

export const adminInvalidTextareaClassName = `block h-[120px] resize-none overflow-y-auto px-[14px] py-[12px] ${adminInputShapeClassName} ${errorBorderClassName} ${adminInputSurfaceClassName}`;

export const adminInvalidEditorClassName = '[--input-editor-border-color:var(--prot-color-border-error)] dark:[--input-editor-border-color:var(--prot-dark-feedback-error)]';

export const adminReadonlyClassName = `flex min-h-[44px] w-full min-w-0 items-center rounded-[14px] border bg-[var(--prot-color-surface-canvas)] px-[14px] py-[11px] font-semibold ${labelClassName} ${secondaryTextClassName} ${borderColorClassName} dark:bg-[var(--prot-dark-background-secondary)]`;

const adminPanelButtonClassName = `flex h-[40px] flex-none cursor-pointer items-center justify-center rounded-[14px] px-[16px] font-semibold whitespace-nowrap disabled:cursor-default ${labelSmallClassName}`;

export const adminCancelButtonClassName = `${adminPanelButtonClassName} border ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`;

export const adminSaveButtonClassName = `${adminPanelButtonClassName} bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6.867px_10.301px_rgba(245,67,54,0.2)] disabled:bg-[var(--prot-color-supporting-e6e8ec)] disabled:text-[#7a7a7a] disabled:drop-shadow-none dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none dark:disabled:bg-[#333] dark:disabled:text-[#999]`;

export const adminDangerButtonClassName = `${adminPanelButtonClassName} border border-[rgba(180,35,24,0.3)] text-[color:var(--prot-color-border-error)] dark:border-[var(--prot-dark-feedback-error)] dark:text-[color:var(--prot-dark-feedback-error)] ${surfaceClassName}`;

export const adminToolButtonClassName = `flex flex-none cursor-pointer items-center justify-center gap-[4px] rounded-[10px] border px-[15px] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-40 ${labelSmallClassName}`;

export const adminLineButtonClassName = `h-[39px] ${adminToolButtonClassName} border-[var(--prot-color-brand-primary)] text-[color:var(--prot-light-brand-cta-accessible)] dark:border-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${surfaceClassName}`;

export const adminPrimaryButtonClassName = `h-[38px] ${adminToolButtonClassName} border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]`;

export const adminToolSelectClassName = `flex h-[36px] max-w-[200px] min-w-0 items-center rounded-[10px] border pr-[36.5px] pl-[14.5px] text-left font-semibold ${labelSmallClassName} ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`;

export const adminDotBadgeClassName = 'h-[19.33px] w-fit items-center pr-[6.26px] pl-[6px]';
