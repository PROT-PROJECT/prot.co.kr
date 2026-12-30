'use client';

import Link from "next/link";
import {useInfiniteQuery, useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import UserEmptyState from "@/components/user/UserEmptyState";
import Skeleton from "@/components/app/Skeleton";
import PtSessionInfo from "@/components/app/PtSessionInfo";
import lessonsApi from "@/lib/api/lessonsApi";
import {LessonStatus} from "@/enums/statuses";
import {FormatBodyPart} from "@/enums/types";
import {formatHourMinutes, formatMonthDayWeekday, getMonthDayWeekday, getNextPageParam, getTotal} from "@/lib/util/utils";

// 마이피티(1:6119) 의 다가오는 일정 카드와 지난 수업 카드 목록 (08 화면별 API)
// 다가오는 일정: GET /api/lessons?status=SCHEDULED&per_page=1 (오늘 0시 이후의 예정, 진행 중 수업 중 가장 가까운 하나). 없으면 카드를 그리지 않는다
// 지난 수업: GET /api/lessons?status=COMPLETED (최근 수업부터, 무한스크롤)
// 카드: 날짜 상자와 날짜 줄은 scheduled_started_at, 장소는 center.name, 제목은 journal.body_part (FormatBodyPart), 운동 칩은 journal.exercises[].exercise.name, 수업 시간은 duration_minutes
// 시작하기 전 수업은 수업일지(journal)가 없어 제목(부위)과 운동 칩을 그리지 않는다 (정해야할것 08-A)
// 지난 수업 카드의 오른쪽 화살표는 그 수업의 수업일지확인(1:6274, /pt/journal/{id})으로 간다. Figma 는 두 번째 카드 화살표에만 연결이 있지만 같은 카드라 모두 건다
// 트레이너가 일지를 작성하지 않은 수업(journal.written_at 이 빈 수업)은 일지를 열 수 없어 화살표를 누를 수 없게 흐리게 둔다 (08 프론트 연동 때 바꿀 것, 디자인 확인 필요)
// Figma 지난 수업 카드는 두 번째 카드(Exercise 13)와 나머지 세 장(Content 14)의 운동 칩 줄이 다르다
// Content 14 는 칩 줄이 카드 양옆 77px 안쪽에 있고 마지막 칩이 고정 폭(42.9px)이라 글자(바벨컬, 레그컬)가 칩 밖으로 넘친다. 다가오는 일정 카드와 같은 Exercise 13 모양으로 통일한다

const upcomingParams = {status: LessonStatus.SCHEDULED, per_page: 1};
const pastParams = {status: LessonStatus.COMPLETED};

// PROT / Card / Patterns. 다크 시안은 카드 위쪽 안에 흰 5% 1px 선(inset 그림자)이 있다
const cardClassName = 'rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const upcomingCardClassName = `px-[16.18px] pt-[9.62px] pb-[10.204px] ${cardClassName} border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]`;

const pastCardClassName = `pt-[16.17px] pr-[16.18px] pb-[9.895px] pl-[16.17px] ${cardClassName} border-[var(--prot-color-supporting-0f172a-alpha-7)] dark:border-[var(--prot-dark-border-default)]`;

const upcomingTitleClassName = 'relative -left-[0.15px] font-extrabold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]';

const pastListClassName = 'flex flex-col gap-[11.559px]';

// 날짜 상자 (5월 / 12)
const dateBoxClassName = 'flex size-[51.997px] flex-none flex-col items-center rounded-[var(--prot-shared-cornerradius-13-485811233520508,13.486px)] text-center';
const dateBoxSkeletonClassName = 'size-[51.997px] flex-none rounded-[var(--prot-shared-cornerradius-13-485811233520508,13.486px)]';
const monthClassName = 'font-bold text-[length:var(--prot-caption-fontsize)] leading-[18px]';
const dayClassName = 'font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[26px]';

const upcomingTextColumnClassName = 'ml-[14.003px] min-w-0 flex-1 pt-[2.85px]';
const pastTextColumnClassName = 'ml-[14.013px] min-w-0 flex-1 pt-[2.86px]';

// 수업 부위가 길면 한 줄로 말줄임한다
const titleClassName = 'truncate font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// 운동 칩 줄. 칩 위 구분선은 카드 안쪽 폭 전체다
const exerciseRowClassName = 'mt-[14.013px] border-t-[0.55px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[13.73px] dark:border-[var(--prot-dark-border-default)]';

const exerciseListClassName = 'flex flex-wrap gap-[var(--prot-shared-itemspacing-6,6px)]';

// 운동 이름은 API 값이라 칩 폭을 고정하지 않고, 많으면 다음 줄로 넘긴다. Figma 수정본 칩(PROT / Badge Kind=Secondary, Size=Small)은 글자가 Label small SemiBold(12px)이고 글자 양옆이 테두리 포함 8px 다
const exerciseChipClassName = 'flex h-[32px] max-w-full items-center rounded-[var(--prot-shared-cornerradius-96-32722473144531,96.327px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] px-[7.037px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 화살표 그림은 20px 상자 안에서 Figma 자리(6.58, 3.25)에 둔다
const arrowClassName = 'relative mt-[16px] ml-[8px] size-[19.998px] flex-none touch-target';

// 운동 칩 자리 폭 (Figma 칩 스쿼트, 레그프레스, 루마니안 데드리프트)
const skeletonChipWidthClassNames = ['w-[62px]', 'w-[82px]', 'w-[138px]'];

// 첫 화면에 보이는 지난 수업 카드 수 (Figma 카드 4장)
const SKELETON_PAST_CARD_COUNT = 4;

function ArrowIcon() {
    return <ThemeImg className="absolute top-[3.25px] left-[6.583px]" src="/images/user-pt/icon_chevron_right.svg" darkSrc="/images/user-pt/icon_chevron_right_dark.svg" width={7.66572} height={13.4983} alt=""/>;
}

// 수업일지의 운동 칩. 시작하기 전 수업은 일지가 없고, 운동이 없는 일지도 있어 칩 줄을 그리지 않는다
function ExerciseChips({journal}) {
    if (journal === null || journal.exercises.length === 0) return null;

    return (
        <div className={exerciseRowClassName}>
            <ul className={exerciseListClassName}>
                {journal.exercises.slice(0, 3).map(journalExercise => (
                    <li key={journalExercise.id} className={exerciseChipClassName}>
                        <span className="min-w-0 truncate">{journalExercise.exercise.name}</span>
                    </li>
                ))}
                {journal.exercises.length > 3 && (
                    <li className={exerciseChipClassName}>+{journal.exercises.length - 3}</li>
                )}
            </ul>
        </div>
    );
}

// 수업 부위 제목. 시작하기 전 수업은 일지가 없고, 부위(body_part)는 비어 있을 수 있다
function LessonTitle({journal}) {
    const bodyPart = journal?.body_part;
    if (!bodyPart) return null;

    return <h3 className={titleClassName}>{FormatBodyPart[bodyPart]}</h3>;
}

// 날짜 상자 안의 월, 일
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

function useUpcomingLessonQuery() {
    return useQuery({
        queryKey: ['lessons', upcomingParams],
        queryFn: () => lessonsApi.index(upcomingParams).then(res => res.data),
    });
}

// 다가오는 일정 (Exercise 12, Selected)
function UpcomingLesson() {
    const {data, isLoading, isError} = useUpcomingLessonQuery();

    if (isLoading) return <UpcomingLessonSkeleton/>;

    // 실패 문구는 axiosInstance 가 알림으로 띄운다. 선택한 헬스장이 없다는 거절은 CenterGuard 가 내 정보를 다시 받은 뒤 띄우거나 센터 선택으로 보낸다
    if (isError) return null;

    // 다가오는 수업이 없으면 카드를 그리지 않는다 (08 프론트 연동 때 바꿀 것)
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

// 지난 수업 (Exercise 13)
function PastLessons() {
    const {data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['lessons', pastParams],
        // 다가오는 일정과 같은 API 라 실패 문구(선택한 헬스장이 없을 때 등)가 두 번 뜨지 않게 이쪽은 알림을 띄우지 않는다
        queryFn: ({pageParam}) => lessonsApi.index({...pastParams, page: pageParam}, {skipAlert: true}).then(res => res.data),
        initialPageParam: 1,
        getNextPageParam,
    });
    const upcoming = useUpcomingLessonQuery();

    if (isLoading || upcoming.isLoading) return <PastLessonsSkeleton/>;

    if (isError) return null;

    if (getTotal(data) === 0) {
        // 다가오는 수업도 없으면 수업일지가 하나도 없는 첫 화면이다 (1837:41978)
        if (upcoming.data?.data.length === 0) {
            return <UserEmptyState className="mt-[150px]" title="아직 수업일지가 없어요" description={'트레이너가 보낸 수업일지와\n다가오는 PT 일정을 확인할 수 있어요.'} actionLabel="PT 신청" href="/trainers"/>;
        }
        return <EmptyNotice className="text-center">아직 지난 수업이 없어요</EmptyNotice>;
    }

    // 다음 쪽을 부르는 감지 줄이 본문 칸 사이 간격을 받지 않게 목록과 한 상자에 둔다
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
    // 일지가 없거나(시작 전에 완료로 바뀐 수업) 작성 전이면 열 수 없다
    const isJournalWritten = Boolean(lesson.journal?.written_at);

    return (
        <li className={pastCardClassName}>
            <div className="flex items-start">
                <div className={`${dateBoxClassName} border border-[var(--prot-color-supporting-f2f2f2)] bg-[var(--prot-color-supporting-f7f7f7)] pt-[3px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)]`}>
                    <DateBoxText lesson={lesson} monthColorClassName="text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]" dayColorClassName="text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]"/>
                </div>
                <div className={pastTextColumnClassName}>
                    <LessonTitle journal={lesson.journal}/>
                    {/* 수업 시간은 실제 시작, 종료 시각이 없으면(관리자가 완료로 바꾼 수업 등) null 이라 그리지 않는다 */}
                    <PtSessionInfo className="mt-[2.19px]" date={formatMonthDayWeekday(lesson.scheduled_started_at)} duration={lesson.duration_minutes === null ? null : formatHourMinutes(lesson.duration_minutes)}/>
                </div>
                {isJournalWritten ? (
                    <Link href={`/pt/journal/${lesson.id}`} aria-label="수업일지 보기" className={`cursor-pointer ${arrowClassName}`}>
                        <ArrowIcon/>
                    </Link>
                ) : (
                    // 수업일지를 작성하지 않은 지난 수업 카드는 화살표를 흐리게(opacity 35%) 두고 누를 수 없다. Figma 에 없는 모습이라 이대로 정했다 (확정된 것 연동-11, 사용자 지시 11-30)
                    <span aria-hidden="true" className={`opacity-35 ${arrowClassName}`}>
                        <ArrowIcon/>
                    </span>
                )}
            </div>
            <ExerciseChips journal={lesson.journal}/>
        </li>
    );
}

// 다가오는 일정을 받기 전 자리. 카드 틀과 다가오는 일정 글자는 그대로 두고 날짜 상자와 날짜 줄을 같은 크기의 상자로 그린다
// 다가오는 수업은 보통 시작 전이라 일지가 없어 부위 제목과 운동 칩 줄이 없다. 그 모양으로 그려 데이터가 와도 아래 지난 수업이 움직이지 않게 한다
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

// 지난 수업을 받기 전 자리. 화살표는 고정 그림이라 그대로 그린다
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

// 부위 제목 (16px, 줄 24px)
function TitleSkeleton() {
    return (
        <div className="py-[4px]">
            <Skeleton className="h-[16px] w-[48px] rounded-[4px]"/>
        </div>
    );
}

// 날짜 줄 (14px, 줄 20px)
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
