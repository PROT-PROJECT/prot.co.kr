'use client';

import {useId} from "react";
import {useInfiniteQuery, useQuery} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import OwnerPanelTitleRow from "@/components/owner/OwnerPanelTitleRow";
import SidePanel from "@/components/owner/SidePanel";
import {chevronIcon, panelCardClassName} from "@/components/owner/TrainerUserListPanel";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import {FormatUserStatus} from "@/enums/statuses";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {formatLessonSummary, formatLessonTitle, formatMonthDay, getNextPageParam, getTotal} from "@/lib/util/utils";

export const detailPanelClassName = 'w-[443.59px] bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-main)]';
export const detailPanelBodyClassName = 'px-[22.75px] pt-[19.875px] pb-[24px]';

export const sectionTitleClassName = `font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`;

const actionCardClassName = `flex min-w-0 cursor-pointer flex-col items-center gap-[6.825px] p-[13.27px] ${panelCardClassName}`;
const actionLabelClassName = `text-center font-bold whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName}`;

const memoCardClassName = `mt-[9.535px] flex flex-col gap-[13.649px] p-[15.545px] ${panelCardClassName}`;

const lessonCardClassName = `flex w-full items-center justify-between gap-[12px] p-[15.545px] text-left ${panelCardClassName}`;

const skeletonLessonCount = 3;

export const lessonTitleSeparator = ', ';
const lessonSummarySeparator = ' / ';

export default function TrainerUserDetailPanel({isOpen, onClose, centerTrainer, trainerUser, onOpenMessage, onOpenJournal, onOpenRoutines}) {
    const titleId = useId();
    const isSelected = centerTrainer !== null && trainerUser !== null;
    const centerTrainerId = isSelected ? centerTrainer.id : null;
    const centerUserId = isSelected ? trainerUser.center_user_id : null;

    const detailQuery = useQuery({
        queryKey: ['owner', 'center-trainers', centerTrainerId, 'users', centerUserId],
        queryFn: () => ownerCenterTrainersApi.user(centerTrainerId, centerUserId).then(response => response.data.data),
        enabled: isOpen && isSelected,
    });
    const lessonsQuery = useInfiniteQuery({
        queryKey: ['owner', 'center-trainers', centerTrainerId, 'users', centerUserId, 'lessons'],
        queryFn: ({pageParam}) => ownerCenterTrainersApi.userLessons(centerTrainerId, centerUserId, {page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: isOpen && isSelected,
    });
    const isDetailLoading = detailQuery.isLoading || detailQuery.isPlaceholderData;
    const detail = !isDetailLoading && detailQuery.data !== undefined ? detailQuery.data : null;
    const isLessonsLoading = lessonsQuery.isLoading || lessonsQuery.isPlaceholderData;
    const lessons = !isLessonsLoading && lessonsQuery.data !== undefined ? lessonsQuery.data : null;

    return (
        <SidePanel
            isOpen={isOpen}
            dimClassName="bg-transparent"
            labelledBy={titleId}
            panelClassName={detailPanelClassName}
            resetScrollOnOpen
        >
            <div className={detailPanelBodyClassName}>
                <OwnerPanelTitleRow titleId={titleId} title="회원 상세" onBack={onClose}/>

                <div className="mt-[41.514px] flex h-[28px] items-center gap-[9.099px]">
                    <p className={`min-w-0 truncate font-bold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>{isSelected ? trainerUser.center_user.name : ''}</p>
                    {isDetailLoading && <Skeleton className="h-[14px] w-[84px] flex-none rounded-[4px]"/>}
                    {detail !== null && <p className={`flex-none font-normal whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>{`${detail.lesson_number}번째 ${FormatUserStatus[detail.status]}`}</p>}
                </div>

                <div className="mt-[22.751px] grid grid-cols-2 gap-[9.099px]">
                    <button type="button" aria-haspopup="dialog" onClick={onOpenRoutines} disabled={!isSelected} className={`${actionCardClassName} disabled:cursor-default`}>
                        <ThemeImg className="size-[40.947px] flex-none" src="/images/owner-trainers/icon_routine.svg" darkSrc="/images/owner-trainers/icon_routine_dark.svg" width={41} height={41} alt=""/>
                        <span className={actionLabelClassName}>작성된 루틴 확인</span>
                    </button>
                    <button type="button" aria-haspopup="dialog" onClick={() => onOpenMessage(trainerUser.center_user)} disabled={!isSelected} className={`${actionCardClassName} disabled:cursor-default`}>
                        <span className="flex size-[40.947px] flex-none items-center justify-center rounded-[11.374px] bg-[var(--prot-color-brand-primary-alpha-4)] dark:bg-[var(--prot-dark-surface-elevated)]">
                            <Img className="size-[20.474px]" src="/images/owner-trainers/icon_chat.svg" width={20} height={20} alt=""/>
                        </span>
                        <span className={actionLabelClassName}>메시지</span>
                    </button>
                </div>

                <section className="mt-[36.397px]">
                    <h3 className={`pt-[2.275px] pl-[11.374px] ${sectionTitleClassName}`}>코칭 메모</h3>
                    {isDetailLoading && (
                        <div aria-busy="true" className={memoCardClassName}>
                            <div className="flex flex-col gap-[6px]">
                                <Skeleton className="my-[3px] h-[14px] w-[80%] rounded-[4px]"/>
                                <Skeleton className="my-[3px] h-[14px] w-[60%] rounded-[4px]"/>
                            </div>
                            <Skeleton className="my-[3px] h-[14px] w-[110px] rounded-[4px]"/>
                        </div>
                    )}
                    {detail !== null && (
                        <div className={memoCardClassName}>
                            {detail.coaching_memo === null ? (
                                <EmptyNotice>작성한 코칭 메모가 없어요</EmptyNotice>
                            ) : (
                                <p className={`font-normal whitespace-pre-line wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{detail.coaching_memo}</p>
                            )}
                            {detail.memo_updated_at !== null && (
                                <p className={`font-normal ${bodySmallClassName} ${tertiaryTextClassName}`}>마지막 수정 {formatMonthDay(detail.memo_updated_at)}</p>
                            )}
                        </div>
                    )}
                </section>

                <section className="mt-[37.155px]">
                    <h3 className={`pt-[6.825px] pl-[11.374px] ${sectionTitleClassName}`}>PT 내역(수업일지)</h3>
                    <ul aria-busy={isLessonsLoading} className="mt-[9.535px] flex flex-col gap-[9.099px]">
                        {isLessonsLoading && Array.from({length: skeletonLessonCount}, (_, index) => (
                            <li key={index} className={lessonCardClassName}>
                                <span className="flex min-w-0 flex-col gap-[4.55px]">
                                    <Skeleton className="my-[4px] h-[16px] w-[96px] rounded-[4px]"/>
                                    <Skeleton className="my-[3px] h-[14px] w-[140px] rounded-[4px]"/>
                                </span>
                                {chevronIcon}
                            </li>
                        ))}
                        {lessons !== null && getTotal(lessons) === 0 && <li><EmptyNotice className="pl-[11.374px]">끝낸 수업이 없어요</EmptyNotice></li>}
                        {lessons !== null && (
                            <InfiniteList data={lessons} renderer={lesson => (
                                <li key={lesson.id}>
                                    <button type="button" aria-haspopup="dialog" onClick={() => onOpenJournal(lesson)} className={`cursor-pointer ${lessonCardClassName}`}>
                                        <span className="flex min-w-0 flex-col gap-[4.55px]">
                                            <span className={`truncate font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{formatLessonTitle(lesson, lessonTitleSeparator)}</span>
                                            <span className={`truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{formatLessonSummary(lesson, lessonSummarySeparator)}</span>
                                        </span>
                                        {chevronIcon}
                                    </button>
                                </li>
                            )}/>
                        )}
                        {lessons !== null && <li><InfinitePagination hasNextPage={lessonsQuery.hasNextPage} isFetchingNextPage={lessonsQuery.isFetchingNextPage} fetchNextPage={lessonsQuery.fetchNextPage}/></li>}
                    </ul>
                </section>
            </div>
        </SidePanel>
    );
}
