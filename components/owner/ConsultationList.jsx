import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {badgeTones, bodySmallClassName, primaryTextClassName} from "@/components/owner/ownerClassNames";
import {ConsultationStatus, FormatConsultationStatus} from "@/enums/statuses";
import {FormatConsultationPurpose} from "@/enums/types";
import {formatMonthDayTime, formatReceivedTime} from "@/lib/util/utils";

const columnsClassName = 'grid grid-cols-[86px_minmax(0,1fr)_148px_198px_150px_72px] pl-[12px]';

const actionLabelClassName = 'flex h-[30px] w-[50.08px] items-center justify-center rounded-[10px] border text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] font-semibold whitespace-nowrap group-focus-visible:border-[rgba(245,67,54,0.4)]';
const answerableLabelColorClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

const actionLabels = {
    [ConsultationStatus.PENDING]: {label: '확인', className: answerableLabelColorClassName},
    [ConsultationStatus.ACCEPTED]: {label: '완료', className: answerableLabelColorClassName},
    [ConsultationStatus.REJECTED]: {label: FormatConsultationStatus[ConsultationStatus.REJECTED], className: `border-transparent ${badgeTones.inactive.className}`},
};

const skeletonRowCount = 10;

const rowClassName = 'h-[68px] border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[0.667px] last:border-b-0 last:pt-0 dark:border-[var(--prot-dark-border-default)]';

export default function ConsultationList({consultations, isLoading, isUnansweredTab, onSelect}) {
    const isLoaded = !isLoading && consultations !== null;

    return (
        <>
            <div className="mt-[4.25px] pr-[20px] pl-[19px]">
                <div className={`${columnsClassName} h-[28px] items-center bg-[var(--prot-color-surface-canvas)] text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-bold whitespace-nowrap text-[color:var(--prot-light-text-tertiary)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                    <span>회원</span>
                    <span>문의 내용</span>
                    <span>방문 목적</span>
                    <span>방문 희망 일시</span>
                    <span>신청 시점</span>
                    <span>관리</span>
                </div>
            </div>

            {isLoading && (
                <ul aria-busy="true" className="mt-[2px] flex flex-col gap-[var(--prot-shared-itemspacing-4,4px)] pr-[20px] pb-[13px] pl-[19px]">
                    {Array.from({length: skeletonRowCount}, (_, index) => (
                        <li key={index} className={rowClassName}>
                            <div className={`${columnsClassName} h-full items-center`}>
                                <Skeleton className="h-[14px] w-[48px] rounded-[4px]"/>
                                <Skeleton className="h-[14px] w-[60%] rounded-[4px]"/>
                                <Skeleton className="h-[14px] w-[72px] rounded-[4px]"/>
                                <Skeleton className="h-[14px] w-[96px] rounded-[4px]"/>
                                <Skeleton className="h-[12px] w-[32px] rounded-[4px]"/>
                                <Skeleton className="ml-[1px] h-[30px] w-[50.08px] rounded-[10px]"/>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
            {isLoaded && consultations.length === 0 && (
                <EmptyNotice className="pt-[16px] pr-[20px] pb-[24px] pl-[20px]">{isUnansweredTab ? '응답을 기다리는 상담 신청이 없어요' : '상담 신청이 없어요'}</EmptyNotice>
            )}
            {isLoaded && consultations.length > 0 && (
            <ul className="mt-[2px] flex flex-col gap-[var(--prot-shared-itemspacing-4,4px)] pr-[20px] pb-[13px] pl-[19px]">
                {consultations.map(consultation => {
                    const isUnanswered = consultation.status === ConsultationStatus.PENDING;
                    const actionLabel = actionLabels[consultation.status];
                    return (
                    <li key={consultation.id} className={rowClassName}>
                        <button
                            type="button"
                            onClick={() => onSelect(consultation)}
                            className={`group relative ${columnsClassName} h-full w-full cursor-pointer items-center text-left outline-none`}
                        >
                            <span className={`min-w-0 truncate pr-[14px] font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>{consultation.center_user.name}</span>
                            <span className={`min-w-0 truncate pr-[19px] font-normal ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{consultation.description}</span>
                            <span className={`min-w-0 truncate pr-[12px] font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{FormatConsultationPurpose[consultation.purpose]}</span>
                            <span className={`min-w-0 truncate pr-[12px] font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{formatMonthDayTime(consultation.visited_at)}</span>
                            <span className="min-w-0 truncate pr-[12px] text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-normal whitespace-nowrap text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{formatReceivedTime(consultation.created_at)}</span>
                            <span className={`ml-[1px] ${actionLabelClassName} ${actionLabel.className}`}>
                                {actionLabel.label}
                            </span>

                            {isUnanswered && (
                                <span className="absolute top-1/2 right-0 mt-[-0.25px] size-[7px] -translate-y-1/2 rounded-[var(--prot-shared-cornerradius-7,7px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
                            )}
                        </button>
                    </li>
                    );
                })}
            </ul>
            )}
        </>
    );
}
