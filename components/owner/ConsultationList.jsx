import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {badgeTones, bodySmallClassName, primaryTextClassName} from "@/components/owner/ownerClassNames";
import {ConsultationStatus, FormatConsultationStatus} from "@/enums/statuses";
import {FormatConsultationPurpose} from "@/enums/types";
import {formatMonthDayTime, formatReceivedTime} from "@/lib/util/utils";

// 회원 상담 신청 내역 목록 보기의 표 머리와 신청 행. Figma 회원 상담 신청 내역01_리스트(1:730), 다크(31:32995)
// Figma 수정본(12-04)은 표 머리를 바탕색 줄(986:19417)로 바꾸고 회원 이름과 요청 사항을 두 줄에서 한 줄의 회원, 문의 내용 칸으로 나눴다. 신청 시점과 관리 라벨도 머리 칸이 생겨 행 가운데 높이다
// 행 전체가 한 버튼이다. 누르면(확인, 완료 글자 포함) 상담 신청 확인 패널(1:1443)을 띄운다. Figma 에 여는 연결은 없고 그 프레임 이름(확인버튼 혹은 해당 상담 신청 클릭시)을 따랐다
// 행 값: 회원 이름과 요청 사항(비워 신청했으면 그 줄을 비운다), 방문 목적, 방문 시간 '3월 14일 11:00'(올해가 아니면 연도를 붙인다), 신청한 때 '어제', 미응답이면 [확인]과 빨간 점, 수락했으면 [완료], 반려했으면 [반려]
// 받는 동안은 행 자리에 스켈레톤을 두고, 신청이 없으면 행 자리에 안내 한 줄을 둔다. 받지 못하면 행 자리를 비운다

// 표 칸 자리. Figma 수정본은 행 안 12px 에서 회원 86px, 문의 내용(남는 폭), 방문 목적 148px, 방문 희망 일시 198px, 신청 시점 150px, 관리 72px 이고 한 줄이다
const columnsClassName = 'grid grid-cols-[86px_minmax(0,1fr)_148px_198px_150px_72px] pl-[12px]';

// 행 오른쪽 버튼 모양 라벨 (PROT / Button Kind=Secondary, Size=Small, 수정본 글자 LabelSmall SemiBold 12px). 키보드로 행에 초점이 오면 Figma Focus 상태(테두리 brand primary 40%)가 된다
const actionLabelClassName = 'flex h-[30px] min-w-[50.08px] items-center justify-center justify-self-start rounded-[10px] border text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] font-semibold whitespace-nowrap group-focus-visible:border-[rgba(245,67,54,0.4)]';
const answerableLabelColorClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

// 상태별 라벨. 미응답 [확인], 수락 [완료] 는 Figma 대로다
// 반려한 상담의 라벨은 Figma 에 없어 '반려' 글자에 대표 웹 휴면, 퇴사 뱃지와 같은 회색 채움으로 그린다. 이대로 정했다 (사용자 지시 11-25, 12-01, 확정된 것 대표연동-8 일부)
const actionLabels = {
    [ConsultationStatus.PENDING]: {label: '확인', className: answerableLabelColorClassName},
    [ConsultationStatus.ACCEPTED]: {label: '완료', className: answerableLabelColorClassName},
    [ConsultationStatus.REJECTED]: {label: FormatConsultationStatus[ConsultationStatus.REJECTED], className: `border-transparent ${badgeTones.inactive.className}`},
    // 회원이 취소한 상담 (Figma 에 없어 반려와 같은 모양)
    [ConsultationStatus.CANCELED]: {label: FormatConsultationStatus[ConsultationStatus.CANCELED], className: `border-transparent ${badgeTones.inactive.className}`},
};

// 상담을 완료하고 결과를 적지 않은 행. Figma 에 없는 상태라 예비 시안이다 (완료, 결과 값은 Spring 응답에만 있다)
const missingResultLabel = {label: '결과 미입력', className: 'border-[rgba(245,67,54,0.4)] px-[4px] text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]'};

// 받기 전 스켈레톤 행 수 (한 페이지 10개)
const skeletonRowCount = 10;

// 행 틀. Figma 행 구분선은 행 높이(68px) 안에 그려져서 위에도 같은 두께를 비워 글자를 행 가운데에 둔다. 마지막 행은 구분선이 없다
const rowClassName = 'h-[68px] border-b-[0.667px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[0.667px] last:border-b-0 last:pt-0 dark:border-[var(--prot-dark-border-default)]';

// consultations: 한 페이지의 상담 신청 (받기 전이나 받지 못했으면 null), isLoading: 받는 중인지 (새로 받는 동안 이전 페이지 값이 있어도 스켈레톤을 둔다)
// isUnansweredTab: 미응답 탭을 골랐는지 (빈 목록 안내 문구가 다르다)
// onSelect(consultation): 행을 누를 때 (상담 신청 확인 패널을 띄운다)
export default function ConsultationList({consultations, isLoading, isUnansweredTab, onSelect}) {
    const isLoaded = !isLoading && consultations !== null;

    return (
        <>
            {/* 표 머리. Figma 수정본 상담 신청 표 헤더(986:19417): 28px 바탕 줄에 회원, 문의 내용, 방문 목적, 방문 희망 일시, 신청 시점, 관리 */}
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
                    const actionLabel = consultation.status === ConsultationStatus.ACCEPTED && consultation.completed_at && consultation.result === null && !consultation.member_withdrawn
                        ? missingResultLabel : actionLabels[consultation.status];
                    return (
                    // Figma 는 두 번째 행만 69px 이라 다른 행(68px)과 같게 맞췄다
                    <li key={consultation.id} className={rowClassName}>
                        <button
                            type="button"
                            onClick={() => onSelect(consultation)}
                            className={`group relative ${columnsClassName} h-full w-full cursor-pointer items-center text-left outline-none`}
                        >
                            {/* 회원 이름, 문의 내용(요청 사항), 방문 목적, 방문 시간, 신청 시점, 관리 라벨을 한 줄에 둔다. 이름과 내용은 API 값이라 칸 끝에서 말줄임한다 */}
                            <span className={`min-w-0 truncate pr-[14px] font-semibold ${bodySmallClassName} ${primaryTextClassName}`}>{consultation.center_user.name}</span>
                            {/* 요청 사항은 비워 신청할 수 있어 비었으면 칸을 비운다 */}
                            <span className={`min-w-0 truncate pr-[19px] font-normal ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{consultation.description}</span>
                            <span className={`min-w-0 truncate pr-[12px] font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{FormatConsultationPurpose[consultation.purpose]}</span>
                            <span className={`min-w-0 truncate pr-[12px] font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{formatMonthDayTime(consultation.visited_at)}</span>
                            <span className="min-w-0 truncate pr-[12px] text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-normal whitespace-nowrap text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">{formatReceivedTime(consultation.created_at)}</span>
                            {/* Figma 는 여섯 번째 행만 Badge 컴포넌트로 그렸는데 모양이 같아 다른 행과 같게 그린다 */}
                            <span className={`ml-[1px] ${actionLabelClassName} ${actionLabel.className}`}>
                                {actionLabel.label}
                            </span>

                            {/* 미응답 점 */}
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
