import {captionClassName} from "@/components/trainer/trainerClassNames";
import {FormatUserStatus, UserStatus} from "@/enums/statuses";

const statusBadgeClassNames = {
    [UserStatus.ACTIVE]: 'bg-[var(--prot-color-status-success-alpha-10)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-feedback-successSurface)] dark:text-[color:var(--prot-dark-feedback-success)]',
    [UserStatus.EXPIRING]: 'bg-[var(--prot-color-status-warning-alpha-10)] text-[color:var(--prot-color-status-warning)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]',
    [UserStatus.NEW]: 'bg-[var(--prot-color-brand-primary-alpha-10)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-text-primary)]',
    [UserStatus.EXPIRED]: 'bg-[var(--prot-color-text-secondary-alpha-10)] text-[color:var(--prot-light-text-secondary)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]',
};

export default function UserStatusBadge({status}) {
    return (
        <span className={`flex h-[24px] flex-none items-center rounded-[var(--prot-shared-cornerradius-6,6px)] px-[8px] py-[3px] text-center font-bold whitespace-nowrap ${captionClassName} ${statusBadgeClassNames[status]}`}>{FormatUserStatus[status]}</span>
    );
}
