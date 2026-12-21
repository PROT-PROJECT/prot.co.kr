'use client';

import Link from "next/link";
import {useInfiniteQuery, useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import PtSessionInfo from "@/components/app/PtSessionInfo";
import lessonsApi from "@/lib/api/lessonsApi";
import {LessonStatus} from "@/enums/statuses";
import {FormatBodyPart} from "@/enums/types";
import {formatMonthDayWeekday, getMonthDayWeekday, getNextPageParam, getTotal} from "@/lib/util/utils";

const upcomingParams = {status: LessonStatus.SCHEDULED, per_page: 1};
const pastParams = {status: LessonStatus.COMPLETED};

const cardClassName = 'rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const upcomingCardClassName = `px-[16.18px] pt-[9.62px] pb-[10.204px] ${cardClassName} border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]`;

const pastCardClassName = `pt-[16.17px] pr-[16.18px] pb-[9.895px] pl-[16.17px] ${cardClassName} border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)]`;

const upcomingTitleClassName = 'relative -left-[0.15px] font-extrabold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]';

const pastListClassName = 'flex flex-col gap-[11.559px]';

const dateBoxClassName = 'flex size-[51.997px] flex-none flex-col items-center rounded-[var(--prot-shared-cornerradius-13-485811233520508,13.486px)] text-center';
const dateBoxSkeletonClassName = 'size-[51.997px] flex-none rounded-[var(--prot-shared-cornerradius-13-485811233520508,13.486px)]';
const monthClassName = 'font-bold text-[length:var(--prot-caption-fontsize)] leading-[18px]';
const dayClassName = 'font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[26px]';

const upcomingTextColumnClassName = 'ml-[14.003px] min-w-0 flex-1 pt-[2.85px]';
const pastTextColumnClassName = 'ml-[14.013px] min-w-0 flex-1 pt-[2.86px]';

const titleClassName = 'truncate font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const exerciseRowClassName = 'mt-[14.013px] border-t-[0.55px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[13.73px] dark:border-[var(--prot-dark-border-default)]';

const exerciseListClassName = 'flex flex-wrap gap-[var(--prot-shared-itemspacing-6,6px)]';

const exerciseChipClassName = 'flex h-[32px] max-w-full items-center rounded-[var(--prot-shared-cornerradius-96-32722473144531,96.327px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] px-[7.037px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const arrowClassName = 'relative mt-[16px] ml-[8px] size-[19.998px] flex-none touch-target';

const skeletonChipWidthClassNames = ['w-[62px]', 'w-[82px]', 'w-[138px]'];

const SKELETON_PAST_CARD_COUNT = 4;

function ArrowIcon() {
    return <ThemeImg className="absolute top-[3.25px] left-[6.583px]" src="/images/user-pt/icon_chevron_right.svg" darkSrc="/images/user-pt/icon_chevron_right_dark.svg" width={7.66572} height={13.4983} alt=""/>;
}

function ExerciseChips({journal}) {
    if (journal === null || journal.exercises.length === 0) return null;

    return (
        <div className={exerciseRowClassName}>
            <ul className={exerciseListClassName}>
                {journal.exercises.map(journalExercise => (
                    <li key={journalExercise.id} className={exerciseChipClassName}>
                        <span className="min-w-0 truncate">{journalExercise.exercise.name}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function LessonTitle({journal}) {
    const bodyPart = journal?.body_part;
    if (!bodyPart) return null;

    return <h3 className={titleClassName}>{FormatBodyPart[bodyPart]}</h3>;
}

function DateBoxText({lesson, monthColorClassName = '', dayColorClassName = ''}) {
    const {month, day} = getMonthDayWeekday(lesson.scheduled_started_at);

    return (
        <>
            <span className={`${monthClassName} ${monthColorClassName}`}>{`${month}월`}</span>
            <span className={`${dayClassName} ${dayColorClassName}`}>{day}</span>
        </>
    );
}

export default function MyPtLessons() {
    return (
        <main className="mt-[19px] flex flex-col gap-[11.559px] pr-[19.99px] pl-[20.01px]">
            <UpcomingLesson/>
            <PastLessons/>
        </main>
    );
}

function UpcomingLesson() {
    const {data, isLoading, isError} = useQuery({
        queryKey: ['lessons', upcomingParams],
        queryFn: () => lessonsApi.index(upcomingParams).then(res => res.data),
    });

    if (isLoading) return <UpcomingLessonSkeleton/>;

    if (isError) return null;

    if (data.data.length === 0) return null;

    const lesson = data.data[0];

    return (
        <section className={upcomingCardClassName}>
            <h2 className={upcomingTitleClassName}>다가오는 일정</h2>
            <div className="mt-[8.97px] flex items-start">
                <div className={`${dateBoxClassName} bg-[var(--prot-color-brand-primary)] pt-[4px] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]`}>
                    <DateBoxText lesson={lesson}/>
                </div>
                <div className={upcomingTextColumnClassName}>
                    <LessonTitle journal={lesson.journal}/>
                    <PtSessionInfo className="mt-[2.19px]" date={formatMonthDayWeekday(lesson.scheduled_started_at)} location={lesson.center.name}/>
                </div>
            </div>
            <ExerciseChips journal={lesson.journal}/>
        </section>
    );
}

function PastLessons() {
    const {data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['lessons', pastParams],
        queryFn: ({pageParam}) => lessonsApi.index({...pastParams, page: pageParam}, {skipAlert: true}).then(res => res.data),
        initialPageParam: 1,
        getNextPageParam,
    });

    if (isLoading) return <PastLessonsSkeleton/>;

    if (isError) return null;

    if (getTotal(data) === 0) {
        return <EmptyNotice className="text-center">아직 지난 수업이 없어요</EmptyNotice>;
    }

    return (
        <div>
            <ul className={pastListClassName}>
                <InfiniteList data={data} renderer={lesson => <PastLessonCard key={lesson.id} lesson={lesson}/>}/>
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </div>
    );
}

function PastLessonCard({lesson}) {
    const isJournalWritten = Boolean(lesson.journal?.written_at);

    return (
        <li className={pastCardClassName}>
            <div className="flex items-start">
                <div className={`${dateBoxClassName} border border-[var(--prot-color-supporting-f2f2f2)] bg-[var(--prot-color-supporting-f7f7f7)] pt-[3px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]`}>
                    <DateBoxText lesson={lesson} monthColorClassName="text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]" dayColorClassName="text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]"/>
                </div>
                <div className={pastTextColumnClassName}>
                    <LessonTitle journal={lesson.journal}/>
                    <PtSessionInfo className="mt-[2.19px]" date={formatMonthDayWeekday(lesson.scheduled_started_at)} duration={lesson.duration_minutes === null ? null : `${lesson.duration_minutes}분`}/>
                </div>
                {isJournalWritten ? (
                    <Link href={`/pt/journal/${lesson.id}`} aria-label="수업일지 보기" className={`cursor-pointer ${arrowClassName}`}>
                        <ArrowIcon/>
                    </Link>
                ) : (
                    <span aria-hidden="true" className={`opacity-35 ${arrowClassName}`}>
                        <ArrowIcon/>
                    </span>
                )}
            </div>
            <ExerciseChips journal={lesson.journal}/>
        </li>
    );
}

function UpcomingLessonSkeleton() {
    return (
        <section aria-busy="true" className={upcomingCardClassName}>
            <h2 className={upcomingTitleClassName}>다가오는 일정</h2>
            <div className="mt-[8.97px] flex items-start">
                <Skeleton className={dateBoxSkeletonClassName}/>
                <div className={upcomingTextColumnClassName}>
                    <SessionInfoSkeleton/>
                </div>
            </div>
        </section>
    );
}

function PastLessonsSkeleton() {
    return (
        <ul aria-busy="true" className={pastListClassName}>
            {Array.from({length: SKELETON_PAST_CARD_COUNT}, (_, index) => (
                <li key={index} className={pastCardClassName}>
                    <div className="flex items-start">
                        <Skeleton className={dateBoxSkeletonClassName}/>
                        <div className={pastTextColumnClassName}>
                            <TitleSkeleton/>
                            <SessionInfoSkeleton/>
                        </div>
                        <span aria-hidden="true" className={arrowClassName}>
                            <ArrowIcon/>
                        </span>
                    </div>
                    <ExerciseChipsSkeleton/>
                </li>
            ))}
        </ul>
    );
}

function TitleSkeleton() {
    return (
        <div className="py-[4px]">
            <Skeleton className="h-[16px] w-[48px] rounded-[4px]"/>
        </div>
    );
}

function SessionInfoSkeleton() {
    return (
        <div className="mt-[2.19px] py-[3px]">
            <Skeleton className="h-[14px] w-[180px] max-w-full rounded-[4px]"/>
        </div>
    );
}

function ExerciseChipsSkeleton() {
    return (
        <div className={exerciseRowClassName}>
            <div className={exerciseListClassName}>
                {skeletonChipWidthClassNames.map(widthClassName => (
                    <Skeleton key={widthClassName} className={`h-[32px] rounded-[var(--prot-shared-cornerradius-96-32722473144531,96.327px)] ${widthClassName}`}/>
                ))}
            </div>
        </div>
    );
}
