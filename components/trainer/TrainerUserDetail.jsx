'use client';

import {useState} from "react";
import Link from "next/link";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import Skeleton from "@/components/app/Skeleton";
import HealthRecordLink from "@/components/trainer/HealthRecordLink";
import CoachingMemoSheet from "@/components/trainer/CoachingMemoSheet";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import TodayLessonCard from "@/components/trainer/TodayLessonCard";
import {bodySmallClassName, captionClassName, cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import useOpenTrainerConversation from "@/hooks/useOpenTrainerConversation";
import useTrainerLessonsQuery from "@/hooks/useTrainerLessonsQuery";
import useTrainerUserQuery from "@/hooks/useTrainerUserQuery";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import {FormatUserStatus, LessonStatus} from "@/enums/statuses";
import {SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {formatLessonSummary, formatLessonTitle, formatMonthDay, getTotal, isNotFoundError} from "@/lib/util/utils";

/*
 * 트레이너앱 회원 상세의 이름 줄, 오늘의 PT, 루틴 작성과 메시지, 코칭 메모, PT 내역. Figma 회원정보_트레이너(1:11899), 다크(31:27573)
 * 회원 상세: GET /api/trainer/users/{centerUser} (설계 11 화면별 API 54, useTrainerUserQuery)
 *   요약 '11번째 · 이용중' 은 lesson_number 와 status. 오늘의 PT 카드는 today_lesson 이 있을 때만 그린다
 *   코칭 메모 제목 옆 '운동 시 주의사항' 은 회원이 동의한 건강정보 시트를 연다 (HealthRecordLink)
 *   코칭 메모는 coaching_memo 를 줄바꿈 그대로, '마지막 수정 5월 9일' 은 memo_updated_at 이다. [수정하기]는 코칭 메모 시트(CoachingMemoSheet)를 연다
 * PT 내역: GET /api/trainer/lessons?center_user_id={centerUser}&status=COMPLETED (설계 08). 카드 '11회차 · 하체' 와 '5월 12일 · 총 6,840 kg'(journal.total_volume)
 *   일지가 없는 지난 수업은 회차와 날짜만 쓴다. 카드는 그 수업의 수업일지 확인(/trainer/lessons/{id}/journal)으로 간다
 * 메시지는 그 회원과의 대화를 열고(없으면 만든다) 대화 상세로 간다 (useOpenTrainerConversation)
 * 담당 회원이 아니면 서버가 거절하고 그 문구가 알림으로 뜬다. 지금 센터가 없으면 부르지 않고 안내와 헬스장 추가하기 링크를 그린다 (NoCenterNotice)
 * 센터에서 삭제된 회원(명부 행 soft delete, 404)은 다시시도 화면으로 보내지 않고 '센터에서 삭제된 회원이에요' 를 그린다
 *   대표나 관리자가 삭제한 회원과 탈퇴 7일 뒤 같은 번호로 다시 가입해 예전 명부 행이 지워진 회원이다
 *   수업 30분 전, 회원 체크인, 담당 회원 등록 푸시는 명부 행이 지워지기 전에 보냈으면 이 화면을 연다 (그 알림 카드는 주소가 없어 누를 수 없다)
 *   Figma 에 없는 화면이라 근무 중인 헬스장이 없을 때처럼 안내 한 줄로 그렸다 (퍼블리싱 결정 트레이너앱.md)
 */

const sectionTitleClassName = `pl-[10px] font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`;

// PROT / Card (Kind=Content 65, 66). 테두리가 있어서 출력의 여백 대체값(12.667px)이 아니라 변수 이름의 값(11.667px)을 쓴다
const actionCardClassName = `flex min-w-0 cursor-pointer flex-col items-center gap-[var(--prot-shared-itemspacing-6,6px)] p-[11.667px] disabled:cursor-default ${cardClassName}`;

// PROT / Icon Button (Kind=Icon Button 31, 32). 다크 시안은 바탕이 brand tint 이고 아이콘은 같은 그림이라 다크 파일이 없다
const actionIconClassName = 'flex size-[36px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-10,10px)] bg-[var(--prot-color-brand-primary-alpha-4)] p-[9px] dark:bg-[var(--prot-dark-brand-tint)]';

const actionLabelClassName = `text-center font-bold whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName}`;

// PROT / Card (Kind=Exercise 71)
const memoCardClassName = `mt-[7px] flex flex-col gap-[var(--prot-shared-itemspacing-12,12px)] p-[13.667px] ${cardClassName}`;

// PROT / Card (Kind=Content 68). 양 끝 정렬이라 Figma 간격 변수(194.1px)는 쓰지 않는다
const lessonCardClassName = `flex items-center justify-between gap-[12px] p-[13.667px] ${cardClassName}`;

// PT 내역 카드 글자를 잇는 글자. 제목은 Figma 가운뎃점을 쉼표로 쓰고(연동-6), 둘째 줄은 무게의 천 단위 쉼표와 섞이지 않게 / 로 쓴다 (사용자 지시 12-07)
const lessonSeparator = ' · ';

const completedLessonForm = (centerUserId) => ({center_user_id: centerUserId, status: LessonStatus.COMPLETED});

// 받기 전 이름 줄, 루틴 작성과 메시지 카드, 코칭 메모 카드 자리. 오늘의 PT 카드는 있을지 몰라서 그리지 않는다
function TrainerUserDetailSkeleton() {
    return (
        <div aria-busy="true">
            <div className="mt-[29px] flex items-center gap-[8px]">
                <Skeleton className="my-[4px] h-[18px] w-[64px] rounded-[4px]"/>
                <Skeleton className="my-[3px] h-[14px] w-[92px] flex-none rounded-[4px]"/>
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

// PT 내역 카드 자리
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

// centerUserId: 주소의 회원(CenterUser) id
export default function TrainerUserDetail({centerUserId}) {
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data: trainerUser, isError, error, isFetching: isTrainerUserFetching} = useTrainerUserQuery(centerUserId, canLoadCenterData, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG);
    // PT 내역은 지금 센터를 확인하고 회원 상세를 다 받은 뒤에 부른다 (담당 회원이 아니면 두 API 가 같이 거절해 알림이 두 번 뜨지 않게)
    // 캐시에 남은 회원 상세를 다시 받는 동안에도 기다린다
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
            {/* 이름은 API 값이라 한 줄로 두고 길면 말줄임한다 */}
            <div className="mt-[29px] flex items-center gap-[8px]">
                <p className={`min-w-0 truncate font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{trainerUser.center_user.name}</p>
                <span className={`flex-none font-normal whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>{`${trainerUser.lesson_number}번째 · ${FormatUserStatus[trainerUser.status]}`}</span>
            </div>

            {todayLesson !== null && <TodayLessonCard lesson={todayLesson} userName={trainerUser.center_user.name} centerUserId={centerUserId}/>}

            <div className={`${todayLesson === null ? 'mt-[18px]' : 'mt-[15px]'} grid grid-cols-2 gap-[8px]`}>
                <Link href={`/trainer/users/${centerUserId}/routines`} className={actionCardClassName}>
                    <span className={actionIconClassName}>
                        <Img className="flex-none" src="/images/trainer-users/icon_pencil.svg" width={18} height={18} alt=""/>
                    </span>
                    <span className={actionLabelClassName}>루틴 작성</span>
                </Link>
                {/* 대화로 옮겨 갈 때까지 다시 누르지 못하게 막는다 */}
                <button type="button" disabled={openConversation.isPending || openConversation.isSuccess || trainerUser.can_message === 0} onClick={() => openConversation.mutate(trainerUser.center_user_id)} className={`${actionCardClassName} ${trainerUser.can_message === 0 ? 'opacity-40' : ''}`}>
                    <span className={actionIconClassName}>
                        <Img className="flex-none" src="/images/trainer-users/icon_message.svg" width={18} height={18} alt=""/>
                    </span>
                    <span className={actionLabelClassName}>메시지</span>
                </button>
            </div>

            {trainerUser.can_message === 0 && <p className={`mt-[8px] text-center font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>담당 회원에게만 메시지를 보낼 수 있어요</p>}

            <Link href={`/trainer/users/${centerUserId}/direct-lesson`} className={`mt-[8px] flex h-[48px] items-center justify-center rounded-full bg-[var(--prot-color-brand-primary)] font-bold text-white dark:bg-[var(--prot-dark-brand-primary)] ${bodySmallClassName}`}>수업 직접 등록</Link>

            <section className="mt-[32px]">
                <div className="flex items-center justify-between gap-[12px]">
                    <h2 className={`pt-[2px] ${sectionTitleClassName}`}>코칭 메모</h2>
                    <HealthRecordLink centerUserId={centerUserId} memberName={trainerUser.center_user.name}/>
                </div>
                <div className={memoCardClassName}>
                    {/* 메모는 줄바꿈을 살려 그대로 보여 주고, 띄어 쓰지 않은 긴 글자도 카드 안에서 줄을 바꾼다. 길게 눌러 선택할 수 있다 (AppFrame 은 글자 선택을 막는다) */}
                    {trainerUser.coaching_memo === null ? (
                        <EmptyNotice>{trainerUser.is_memo_locked === 1 ? '담당이 끝난 회원이라 메모를 볼 수 없어요' : '작성한 코칭 메모가 없어요'}</EmptyNotice>
                    ) : (
                        <p className={`font-normal whitespace-pre-line wrap-anywhere select-text ${bodySmallClassName} ${primaryTextClassName}`}>{trainerUser.coaching_memo}</p>
                    )}
                    <div className="flex items-start justify-between gap-[12px]">
                        <p className={`min-w-0 font-normal ${captionClassName} text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                            {trainerUser.memo_updated_at === null ? '' : `마지막 수정 ${formatMonthDay(trainerUser.memo_updated_at)}`}
                        </p>
                        {/* 수정 화면이 Figma 에 없어 바텀시트로 고친다 (정해야할것 트레이너-6, 11-G) */}
                        {trainerUser.is_memo_locked !== 1 && (
                            <button type="button" onClick={() => setIsMemoSheetOpen(true)} className={`relative flex flex-none cursor-pointer items-center gap-[var(--prot-shared-itemspacing-4,4px)] font-medium whitespace-nowrap touch-target ${captionClassName} ${secondaryTextClassName}`}>
                                <ThemeImg className="flex-none" src="/images/trainer-users/icon_pencil_small.svg" darkSrc="/images/trainer-users/icon_pencil_small_dark.svg" width={11} height={11} alt=""/>
                                수정하기
                            </button>
                        )}
                    </div>
                </div>
                <CoachingMemoSheet isOpen={isMemoSheetOpen} onClose={() => setIsMemoSheetOpen(false)} centerUserId={centerUserId} memo={trainerUser.coaching_memo}/>
            </section>

            {/* Figma 코칭 메모 카드는 묶음 상자보다 7px 아래로 나와 있어서, 다음 묶음은 카드 아래 끝에서 25px 떨어져 있다 */}
            <section className="mt-[25px]">
                <h2 className={`pt-[6px] ${sectionTitleClassName}`}>PT 내역(수업일지)</h2>
                {lessons === undefined && !isLessonsError && (
                    <ul aria-busy="true" className="mt-[7px] flex flex-col gap-[8px]">
                        {[1, 2, 3].map(key => <LessonCardSkeleton key={key}/>)}
                    </ul>
                )}
                {lessons !== undefined && getTotal(lessons) === 0 && <EmptyNotice className="mt-[47px] text-center">아직 수업 일지가 없어요.<br/>첫 수업을 마치고 일지를 작성해 보세요.</EmptyNotice>}
                {lessons !== undefined && getTotal(lessons) > 0 && (
                    <>
                        <ul className="mt-[7px] flex flex-col gap-[8px]">
                            <InfiniteList data={lessons} renderer={lesson => (
                                <li key={lesson.id}>
                                    {/* 회차와 날짜는 API 값이라 한 줄로 두고 길면 말줄임한다 */}
                                    <Link href={`/trainer/lessons/${lesson.id}/journal`} className={`cursor-pointer ${lessonCardClassName}`}>
                                        <span className="flex min-w-0 flex-col gap-[4px]">
                                            <span className={`truncate font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{formatLessonTitle(lesson, lessonSeparator)}</span>
                                            <span className={`truncate font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{formatLessonSummary(lesson, lessonSeparator)}</span>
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
