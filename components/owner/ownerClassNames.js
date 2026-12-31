export const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

export const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

export const labelClassName = 'text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

export const labelSmallClassName = 'text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

export const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export const tertiaryTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export const brandTextClassName = 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]';

export const scrollTargetClassName = 'scroll-mt-[88px]';

export const borderColorClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)]';

export const surfaceClassName = 'bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

export const cardClassName = `rounded-[var(--prot-shared-cornerradius-18,18px)] border drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:drop-shadow-none ${borderColorClassName} ${surfaceClassName}`;

export const glassCardClassName = `rounded-[var(--prot-shared-cornerradius-18,18px)] border drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)] ${borderColorClassName} ${surfaceClassName}`;

export const settingsCardClassName = `rounded-[var(--prot-shared-cornerradius-30-90218734741211,30.902px)] border-[1.717px] drop-shadow-[0px_1.717px_1.717px_rgba(23,23,23,0.04)] dark:drop-shadow-none ${borderColorClassName} ${surfaceClassName}`;

export const dialogTitleClassName = 'font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-supporting-000000)] dark:text-[color:var(--prot-dark-text-primary)]';

export const controlClassName = 'flex h-[40.018px] w-[106.063px] flex-none items-center justify-center rounded-[171.679px] border-[1.717px] text-center font-semibold whitespace-nowrap';

export const selectedControlClassName = `${labelClassName} border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6.867px_10.301px_rgba(245,67,54,0.2)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none`;

export const defaultControlClassName = `${labelSmallClassName} border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-secondary)]`;

export const outlineButtonClassName = `flex flex-none cursor-pointer items-center justify-center rounded-[17.168px] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold whitespace-nowrap disabled:cursor-default dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`;

export const addressSearchButtonClassName = `h-[44.018px] w-[73.513px] rounded-[13.734px] ${outlineButtonClassName} ${labelClassName} ${primaryTextClassName}`;

export const settingsCardTitleClassName = `font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`;

export const settingsCardDescriptionClassName = `font-normal break-keep ${bodySmallClassName} ${secondaryTextClassName}`;

export const settingsCardButtonClassName = `flex h-[40px] cursor-pointer items-center justify-center rounded-[10px] border px-[16px] font-semibold whitespace-nowrap disabled:cursor-default disabled:opacity-50 ${bodySmallClassName} ${borderColorClassName} ${surfaceClassName} ${primaryTextClassName}`;

export const selectedTabClassName = `drop-shadow-[0px_1px_1px_rgba(23,23,23,0.06)] dark:drop-shadow-none ${surfaceClassName} ${primaryTextClassName}`;

export const tableDotBadgeClassName = 'h-[19.33px] w-fit items-start px-[8px]';
export const tableDotBadgeDotClassName = 'mt-[7.17px]';

export const badgeTones = {
    success: {
        className: 'bg-[var(--prot-color-status-success-alpha-10)] text-[color:var(--prot-color-status-success)] dark:bg-[var(--prot-dark-feedback-successSurface)] dark:text-[color:var(--prot-dark-feedback-success)]',
        dotClassName: 'bg-[var(--prot-color-status-success)] dark:bg-[var(--prot-dark-feedback-success)]',
    },
    warning: {
        className: 'bg-[var(--prot-color-status-warning-alpha-12)] text-[color:var(--prot-color-status-warning)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]',
        dotClassName: 'bg-[var(--prot-color-status-warning)] dark:bg-[var(--prot-dark-brand-primary)]',
    },
    inactive: {
        className: 'bg-[var(--prot-color-supporting-0f172a-alpha-7)] text-[color:var(--prot-light-text-secondary)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]',
        dotClassName: 'bg-[var(--prot-color-text-secondary)] dark:bg-[var(--prot-dark-text-secondary)]',
    },
};

export const tableCheckboxClassName = 'block size-[16px] flex-none cursor-pointer rounded-[var(--prot-shared-cornerradius-4,4px)] border before:absolute before:-inset-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgba(245,67,54,0.4)] disabled:cursor-default';

export const tableCheckboxUncheckedClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-control)] dark:bg-transparent';

export const tableCheckboxCheckedClassName = 'border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]';

export const tableSelectedRowClassName = 'bg-[rgba(245,67,54,0.05)] dark:bg-[rgba(245,67,54,0.1)]';

export const tableHeaderLabelClassName = `min-w-0 truncate font-bold ${captionClassName} ${tertiaryTextClassName}`;

export const tableMainTextClassName = `truncate ${bodySmallClassName} ${primaryTextClassName}`;

export const tableSubTextClassName = `truncate font-normal ${captionClassName} ${tertiaryTextClassName}`;

export const rowIconButtonClassName = `flex size-[28px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-8,8px)] border ${borderColorClassName} ${surfaceClassName}`;

export const errorBorderClassName = 'border-[var(--prot-color-border-error)] dark:border-[var(--prot-dark-feedback-error)]';

export const errorTextClassName = 'text-[color:var(--prot-color-border-error)] dark:text-[color:var(--prot-dark-text-primary)]';

export const placeholderClassName = 'placeholder:text-[color:var(--prot-color-supporting-757575)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]';

export const textareaClassName = `block h-[92.037px] w-full resize-none overflow-y-auto rounded-[17.168px] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] p-[16px] font-semibold outline-none ${bodySmallClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[0px_4px_12px_0px_rgba(20,20,20,0.2),inset_0px_1px_0px_0px_rgba(255,255,255,0.05)]`;

export const modalPanelClassName = 'max-w-[460px] rounded-[var(--prot-shared-cornerradius-30-90218734741211,30.902px)] bg-[var(--prot-color-surface-default)] shadow-[0px_41.203px_103.007px_0px_rgba(23,23,23,0.28)] dark:bg-[var(--prot-dark-background-main)] dark:shadow-none';

export const modalTitleBarClassName = 'border-b-[0.981px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[17px] pr-[23.8px] pl-[24.02px] dark:border-[var(--prot-dark-border-default)]';

export const modalDescriptionClassName = `-mt-[1.56px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`;

export const modalInfoRowClassName = `flex min-h-[40px] items-center justify-between gap-[16px] border-b-[0.981px] border-[var(--prot-color-supporting-0f172a-alpha-7)] py-[9px] last:border-b-0 dark:border-[var(--prot-dark-border-default)] ${bodySmallClassName}`;

export const modalFieldLabelClassName = `block font-bold whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`;

const modalInputBorderColorClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-13)] dark:border-[var(--prot-dark-border-control)]';

const modalInputShapeClassName = 'mt-[4.29px] h-[44.018px] w-full min-w-0 rounded-[var(--prot-shared-cornerradius-17-16788101196289,17.168px)] border-[1.717px] bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const modalInputTextClassName = `font-semibold outline-none ${bodySmallClassName} ${primaryTextClassName} ${placeholderClassName}`;

export const modalInputBoxClassName = `${modalInputShapeClassName} ${modalInputBorderColorClassName}`;

export const modalInputClassName = `${modalInputBoxClassName} ${modalInputTextClassName}`;

export const modalInvalidInputClassName = `${modalInputShapeClassName} ${errorBorderClassName} ${modalInputTextClassName}`;

export const modalUnitClassName = `pointer-events-none absolute top-[14.304px] font-semibold whitespace-nowrap ${bodySmallClassName} ${tertiaryTextClassName}`;

export const modalFooterClassName = 'mt-[22.006px] flex h-[72.603px] items-start justify-end gap-[8.98px] border-t-[0.981px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-supporting-fafbfd)] pt-[15.6px] pr-[23.8px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]';

export const modalCancelButtonClassName = `flex h-[40.018px] w-[51.641px] flex-none cursor-pointer items-center justify-center rounded-[17.168px] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold whitespace-nowrap ${labelSmallClassName} ${primaryTextClassName} dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]`;

export const modalSaveButtonClassName = `flex h-[40.018px] flex-none cursor-pointer items-center justify-center gap-[8px] rounded-[17.168px] bg-[var(--prot-color-brand-primary)] px-[14px] font-semibold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6.867px_10.301px_rgba(245,67,54,0.2)] disabled:cursor-default disabled:bg-[var(--prot-color-supporting-e6e8ec)] disabled:text-[#7a7a7a] disabled:drop-shadow-none disabled:[&_img]:brightness-[0.478] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none dark:disabled:bg-[#333] dark:disabled:text-[#999] dark:disabled:[&_img]:brightness-[0.832]`;

// 붉은 글자 상태 뱃지 (포인트/쿠폰의 '교환 가능', '사용 가능', 보유 기구의 총 대수)
export const brandBadgeClassName = `flex-none rounded-[6px] bg-[rgba(245,67,54,0.08)] px-[8px] py-[3px] font-bold whitespace-nowrap dark:bg-[rgba(245,67,54,0.16)] ${captionClassName} ${brandTextClassName}`;
