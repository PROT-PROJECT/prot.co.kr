export const fixedBottomClassName = 'fixed inset-x-0 bottom-0 mx-auto max-w-[var(--app-max-width)]';

export const bottomButtonBarClassName = `${fixedBottomClassName} flex gap-[8px] bg-[var(--prot-color-supporting-fcfcfc)] px-[20px] pt-[12px] pb-[calc(28px+env(safe-area-inset-bottom))] dark:bg-[var(--prot-dark-background-main)]`;

export const bottomFadeClassName = 'bg-linear-to-t from-[#f6f6f6] from-60% to-[rgba(246,246,246,0)] dark:bg-none dark:bg-[var(--prot-dark-background-secondary)]';

export const selectedChipColorClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

export const otherChipColorClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-primary)]';

const primaryButtonBaseClassName = 'flex cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none';

export const primaryButtonClassName = `${primaryButtonBaseClassName} font-semibold`;

export const boldPrimaryButtonClassName = `${primaryButtonBaseClassName} font-bold`;

export const disabledPrimaryButtonClassName = 'flex items-center justify-center rounded-[100px] bg-[var(--prot-color-supporting-e6e8ec)] px-[8px] text-center font-semibold whitespace-nowrap text-[#7a7a7a] dark:bg-[#333] dark:text-[#999]';

export const secondaryButtonClassName = 'flex cursor-pointer items-center justify-center rounded-[100px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[8px] text-center font-semibold whitespace-nowrap text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

export const mediumButtonClassName = 'flex h-[44px] min-w-0 cursor-pointer items-center justify-center rounded-[16px] px-[8px] font-semibold whitespace-nowrap';

export const mediumPrimaryButtonColorClassName = 'bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none';

export const mediumSecondaryButtonColorClassName = 'border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-muted-contrast)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

export const patternCardClassName = 'rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

export const labelClassName = 'text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

export const labelLargeClassName = 'text-[length:var(--prot-labellarge-fontsize)] leading-[var(--prot-labellarge-lineheight)]';

export const menuRowClassName = 'flex h-[47.33px] w-full cursor-pointer items-center justify-between rounded-[18px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[16px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

export const tooltipClassName = 'rounded-[var(--prot-shared-cornerradius-8,8px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[11px] py-[7px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] drop-shadow-[2px_4px_2px_rgba(0,0,0,0.1)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-main)] dark:text-[color:var(--prot-dark-text-primary)] dark:drop-shadow-none';

export const policyBoxClassName = 'rounded-[12px] bg-[var(--prot-color-supporting-f7f7f7)] px-[14px] py-[12px] dark:bg-[var(--prot-dark-background-secondary)]';

export const policyLinkButtonClassName = 'relative touch-target cursor-pointer self-start text-left font-semibold underline underline-offset-2 text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
