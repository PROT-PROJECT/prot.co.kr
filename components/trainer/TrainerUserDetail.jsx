'use client';

import {useState} from "react";
import Link from "next/link";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import Skeleton from "@/components/app/Skeleton";
import CoachingMemoSheet from "@/components/trainer/CoachingMemoSheet";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import TodayLessonCard from "@/components/trainer/TodayLessonCard";
import UserStatusBadge from "@/components/trainer/UserStatusBadge";
import {bodySmallClassName, captionClassName, cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import useOpenTrainerConversation from "@/hooks/useOpenTrainerConversation";
import useTrainerLessonsQuery from "@/hooks/useTrainerLessonsQuery";
import useTrainerUserQuery from "@/hooks/useTrainerUserQuery";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import {LessonStatus} from "@/enums/statuses";
import {SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {formatLessonSummary, formatLessonTitle, formatMonthDay, getTotal, isNotFoundError} from "@/lib/util/utils";

const sectionTitleClassName = `pl-[10px] font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`;

const actionCardClassName = `flex min-w-0 cursor-pointer flex-col items-center gap-[var(--prot-shared-itemspacing-6,6px)] p-[11.667px] disabled:cursor-default ${cardClassName}`;

const actionIconClassName = 'flex size-[36px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-10,10px)] bg-[var(--prot-color-brand-primary-alpha-4)] p-[9px] dark:bg-[var(--prot-dark-brand-tint)]';

const actionLabelClassName = `text-center font-bold whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName}`;

const memoCardClassName = `mt-[7px] flex flex-col gap-[var(--prot-shared-itemspacing-12,12px)] p-[13.667px] ${cardClassName}`;

const lessonCardClassName = `flex items-center justify-between gap-[12px] p-[13.667px] ${cardClassName}`;

const lessonTitleSeparator = ', ';
const lessonSummarySeparator = ' / ';

const completedLessonForm = (centerUserId) => ({center_user_id: centerUserId, status: LessonStatus.COMPLETED});

function TrainerUserDetailSkeleton() {
    return (
        <div aria-busy="true">
            <div className="mt-[29px] flex items-center gap-[8px]">
                <Skeleton className="my-[4px] h-[18px] w-[64px] rounded-[4px]"/>
                <span className="flex flex-none items-center gap-[6px]">
                    <Skeleton className="my-[3px] h-[14px] w-[40px] rounded-[4px]"/>
                    <Skeleton className="h-[24px] w-[46px] rounded-[var(--prot-shared-cornerradius-6,6px)]"/>
                </span>
            </div>
            <div className="mt-[18px] grid grid-cols-2 gap-[8px]">
                {[1, 2].map(key => (
                    <div key={key} className={`flex flex-col items-center gap-[var(--prot-shared-itemspacing-6,6px)] p-[11.667px] ${cardClassName}`}>
                        <Skeleton className="size-[36px] rounded-[var(--prot-shared-cornerradius-10,10px)]"/>
                        <Skeleton className="my-[3px] h-[14px] w-[48px] rounded-[4px]"/>
                    </div>
                ))}
            </div>
            <section className="mt-[32px]">
                <h2 className={`pt-[2px] ${sectionTitleClassName}`}>코칭 메모</h2>
                <div className={memoCardClassName}>
                    <div className="flex flex-col gap-[6px]">
                        <Skeleton className="my-[3px] h-[14px] w-[80%] rounded-[4px]"/>
                        <Skeleton className="my-[3px] h-[14px] w-[60%] rounded-[4px]"/>
                    </div>
                    <Skeleton className="my-[3px] h-[12px] w-[96px] rounded-[4px]"/>
                </div>
            </section>
        </div>
    );
}

function LessonCardSkeleton() {
    return (
        <li className={lessonCardClassName}>
            <span className="flex flex-col gap-[4px]">
                <Skeleton className="my-[3px] h-[14px] w-[72px] rounded-[4px]"/>
                <Skeleton className="my-[3px] h-[14px] w-[120px] rounded-[4px]"/>
            </span>
            <ThemeImg className="flex-none" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>
        </li>
    );
}

export default function TrainerUserDetail({centerUserId}) {
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data: trainerUser, isError, error, isFetching: isTrainerUserFetching} = useTrainerUserQuery(centerUserId, canLoadCenterData, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG);
    const canLoadLessons = canLoadCenterData && trainerUser !== undefined && !isTrainerUserFetching && !isError;
    const {data: lessons, isError: isLessonsError, hasNextPage, isFetchingNextPage, fetchNextPage} = useTrainerLessonsQuery(completedLessonForm(centerUserId), canLoadLessons);
    const openConversation = useOpenTrainerConversation();
    const [isMemoSheetOpen, setIsMemoSheetOpen] = useState(false);

    if (isChecked && !hasCenter) return <NoCenterNotice className="mt-[29px]"/>;
    if (isError && isNotFoundError(error)) return <EmptyNotice className="mt-[29px]">센터에서 삭제된 회원이에요</EmptyNotice>;
    if (isError) return null;
    if (trainerUser === undefined) return <TrainerUserDetailSkeleton/>;

    const todayLesson = trainerUser.today_lesson;

    return (
        <>
            <div className="mt-[29px] flex items-center gap-[8px]">
                <p className={`min-w-0 truncate font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{trainerUser.center_user.name}</p>
                <span className="flex flex-none items-center gap-[6px]">
                    <span className={`font-normal whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>{`${trainerUser.lesson_number}번째`}</span>
                    <UserStatusBadge status={trainerUser.status}/>
                </span>
            </div>

            {todayLesson !== null && <TodayLessonCard lesson={todayLesson} userName={trainerUser.center_user.name} centerUserId={centerUserId}/>}

            <div className={`${todayLesson === null ? 'mt-[18px]' : 'mt-[15px]'} grid grid-cols-2 gap-[8px]`}>
                <Link href={`/trainer/users/${centerUserId}/routines`} className={actionCardClassName}>
                    <span className={actionIconClassName}>
                        <Img className="flex-none" src="/images/trainer-users/icon_pencil.svg" width={18} height={18} alt=""/>
                    </span>
                    <span className={actionLabelClassName}>일지 작성</span>
                </Link>
                <button type="button" disabled={openConversation.isPending || openConversation.isSuccess} onClick={() => openConversation.mutate(trainerUser.center_user_id)} className={actionCardClassName}>
                    <span className={actionIconClassName}>
                        <Img className="flex-none" src="/images/trainer-users/icon_message.svg" width={18} height={18} alt=""/>
                    </span>
                    <span className={actionLabelClassName}>메시지</span>
                </button>
            </div>

            <section className="mt-[32px]">
                <h2 className={`pt-[2px] ${sectionTitleClassName}`}>코칭 메모</h2>
                <div className={memoCardClassName}>
                    {trainerUser.coaching_memo === null ? (
                        <EmptyNotice>작성한 코칭 메모가 없어요</EmptyNotice>
                    ) : (
                        <p className={`font-normal whitespace-pre-line wrap-anywhere select-text ${bodySmallClassName} ${primaryTextClassName}`}>{trainerUser.coaching_memo}</p>
                    )}
                    <div className="flex items-start justify-between gap-[12px]">
                        <p className={`min-w-0 font-normal ${captionClassName} text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                            {trainerUser.memo_updated_at === null ? '' : `마지막 수정 ${formatMonthDay(trainerUser.memo_updated_at)}`}
                        </p>
                        <button type="button" onClick={() => setIsMemoSheetOpen(true)} className={`relative flex flex-none cursor-pointer items-center gap-[var(--prot-shared-itemspacing-4,4px)] font-medium whitespace-nowrap touch-target ${captionClassName} ${secondaryTextClassName}`}>
                            <ThemeImg className="flex-none" src="/images/trainer-users/icon_pencil_small.svg" darkSrc="/images/trainer-users/icon_pencil_small_dark.svg" width={11} height={11} alt=""/>
                            수정하기
                        </button>
                    </div>
                </div>
                <CoachingMemoSheet isOpen={isMemoSheetOpen} onClose={() => setIsMemoSheetOpen(false)} centerUserId={centerUserId} memo={trainerUser.coaching_memo}/>
            </section>

            <section className="mt-[25px]">
                <h2 className={`pt-[6px] ${sectionTitleClassName}`}>PT 내역(수업일지)</h2>
                {lessons === undefined && !isLessonsError && (
                    <ul aria-busy="true" className="mt-[7px] flex flex-col gap-[8px]">
                        {[1, 2, 3].map(key => <LessonCardSkeleton key={key}/>)}
                    </ul>
                )}
                {lessons !== undefined && getTotal(lessons) === 0 && <EmptyNotice className="mt-[7px] pl-[10px]">끝낸 수업이 없어요</EmptyNotice>}
                {lessons !== undefined && getTotal(lessons) > 0 && (
                    <>
                        <ul className="mt-[7px] flex flex-col gap-[8px]">
                            <InfiniteList data={lessons} renderer={lesson => (
                                <li key={lesson.id}>
                                    <Link href={`/trainer/lessons/${lesson.id}/journal`} className={`cursor-pointer ${lessonCardClassName}`}>
                                        <span className="flex min-w-0 flex-col gap-[4px]">
                                            <span className={`truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{formatLessonTitle(lesson, lessonTitleSeparator)}</span>
                                            <span className={`truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{formatLessonSummary(lesson, lessonSummarySeparator)}</span>
                                        </span>
                                        <ThemeImg className="flex-none" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>
                                    </Link>
                                </li>
                            )}/>
                        </ul>
                        <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
                    </>
                )}
            </section>
        </>
    );
}
