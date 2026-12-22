import {captionClassName} from "@/components/trainer/trainerClassNames";
import {FormatUserStatus, UserStatus} from "@/enums/statuses";

// 트레이너 기준 회원 상태 뱃지 (이용중, 만료 임박, 신규, 만료). Figma 회원관리 목록 카드의 상태 뱃지다
// 회원 목록(UserBoard)과, Figma 에는 '11번째, 이용중' 글자로 된 회원 상세 이름 줄(TrainerUserDetail)과 예약 요청 상세 시트(BookingRequestSheet)가 같이 쓴다. Figma 에 없는 모습이라 이대로 정했다 (사용자 지시 11-25, 12-01, 확정된 것 트레이너-14)

// 상태 뱃지 색. 다크 시안은 이용중, 만료임박, 신규, 만료 모두 밝은 시안과 다른 색이다
const statusBadgeClassNames = {
    [UserStatus.ACTIVE]: 'bg-[var(--prot-color-status-success-alpha-10)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-feedback-successSurface)] dark:text-[color:var(--prot-dark-feedback-success)]',
    [UserStatus.EXPIRING]: 'bg-[var(--prot-color-status-warning-alpha-10)] text-[color:var(--prot-color-status-warning)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]',
    [UserStatus.NEW]: 'bg-[var(--prot-color-brand-primary-alpha-10)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[color:var(--prot-dark-text-primary)]',
    [UserStatus.EXPIRED]: 'bg-[var(--prot-color-text-secondary-alpha-10)] text-[color:var(--prot-light-text-secondary)] dark:bg-[var(--prot-dark-surface-selected)] dark:text-[color:var(--prot-dark-text-secondary)]',
};

// status: 트레이너 기준 회원 상태 (UserStatus::getTrainerValues 중 하나)
export default function UserStatusBadge({status}) {
    return (
        <span className={`flex h-[24px] flex-none items-center rounded-[var(--prot-shared-cornerradius-6,6px)] px-[8px] py-[3px] text-center font-bold whitespace-nowrap ${captionClassName} ${statusBadgeClassNames[status]}`}>{FormatUserStatus[status]}</span>
    );
}
