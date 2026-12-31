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
import UpcomingLessonSection from "@/components/owner/UpcomingLessonSection";
import SidePanel from "@/components/owner/SidePanel";
import {chevronIcon, panelCardClassName} from "@/components/owner/TrainerUserListPanel";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import {FormatUserStatus} from "@/enums/statuses";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName, tertiaryTextClassName} from "@/components/owner/ownerClassNames";
import {formatLessonSummary, formatLessonTitle, formatMonthDay, getNextPageParam, getTotal} from "@/lib/util/utils";

// 회원별 정보 및 일지 확인(1:13556, 다크 31:36522) 443.59x959.98. 선택한 트레이너의 회원 리스트 패널에서 회원 카드를 누르면 그 위에 띄운다
// Figma 에 여는 연결이 없다. 같은 폭, 같은 자리의 패널이라 회원 리스트 패널을 덮고, 딤은 아래 패널이 이미 깔아서 투명으로 둔다
// 전환은 대표 웹의 다른 오른쪽 패널과 같다 (SidePanel, MOVE_IN LEFT 0.3초 EASE_OUT)
// 왼쪽 위 화살표(‹)는 Figma 연결이 없지만 띄운 화면의 뒤로가기라 이 패널을 닫고 회원 리스트로 돌아간다
// 제목 줄 오른쪽 더보기 아이콘(1:13625)은 Figma 에서 투명(opacity 0)이라 그리지 않고, 제목 자리가 같도록 그 폭만큼 비워 둔다 (OwnerPanelTitleRow)
// 값 (11 화면별 API 114. 보기만 한다. 코칭 메모는 트레이너만 고친다)
//   이름은 고른 회원 카드의 이름이고, 요약 '11번째 이용중', 코칭 메모, '마지막 수정 5월 9일' 은 GET /api/owner/center-trainers/{centerTrainer}/users/{centerUser}
//   코칭 메모가 없으면 메모 카드 안에 '작성한 코칭 메모가 없어요' 를 둔다 (트레이너앱 회원 상세와 같은 문구)
//   PT 내역은 GET .../lessons (끝낸 수업, 최근 수업부터) 무한 목록이다. 카드 '11회차, 하체', '5월 12일 / 총 6,840 kg'(수업일지 총 볼륨). 일지가 없으면 회차와 날짜만 쓴다
//   목록 아래 끝까지 내리면 다음 페이지를 받는다. 끝낸 수업이 없으면 '끝낸 수업이 없어요' 를 둔다
//   받는 동안과 다른 회원을 골라 새로 받는 동안 요약, 메모 카드, PT 내역 카드 자리에 스켈레톤을 두고, 받지 못하면 그 자리를 비운다
// 이동
//   메시지 → 회원 관리03_메시지(1:15136, UserMessagePanel). Figma 연결은 없지만 대표 웹에서 회원과 대화하는 화면이 그 패널이다
//   PT 내역(수업일지) 카드 → 그 수업의 수업일지 패널(LessonJournalPanel)을 이 패널 위에 띄운다. Figma 에 수업일지 화면이 없어 정한 기본안이다 (사용자 지시 12-10, 정해야할것 대표-15)
//   작성된 루틴 확인 → 이 트레이너가 이 회원에게 쓴 루틴 카드 목록 패널(TrainerUserRoutinePanel)을 이 패널 위에 띄운다. Figma 에 대표 웹 루틴 화면이 없어 정한 기본안이다 (사용자 결정 12-11, 정해야할것 대표-16)
// 코칭 메모 카드 오른쪽 아래의 빈 칸(59.06x14, 1:13559 등)은 그려진 것이 없어 넣지 않았다

// 패널 틀(폭, 바탕)과 안쪽 여백. 이 패널 위에 띄우는 수업일지 패널, 작성된 루틴 패널과 수업 일지 전체 패널도 같은 틀이다
export const detailPanelClassName = 'w-[443.59px] bg-[var(--prot-color-supporting-fcfcfc)] dark:bg-[var(--prot-dark-background-main)]';
export const detailPanelBodyClassName = 'px-[22.75px] pt-[19.875px] pb-[24px]';

// 묶음 제목 (코칭 메모, PT 내역. 수업일지 패널도 같이 쓴다)
export const sectionTitleClassName = `font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`;

// PROT / Card (Kind=Workout routine 106, Content 107). 테두리 1.137px 안쪽 여백은 변수 이름의 값(13.27px)이다
const actionCardClassName = `flex min-w-0 cursor-pointer flex-col items-center gap-[6.825px] p-[13.27px] ${panelCardClassName}`;
const actionLabelClassName = `text-center font-bold whitespace-nowrap ${bodySmallClassName} ${primaryTextClassName}`;

// PROT / Card (Kind=Exercise 110)
const memoCardClassName = `mt-[9.535px] flex flex-col gap-[13.649px] p-[15.545px] ${panelCardClassName}`;

// PROT / Card (Kind=Content 108). 양 끝 정렬이라 Figma 간격 변수(220.77px)는 쓰지 않는다
const lessonCardClassName = `flex w-full items-center justify-between gap-[12px] p-[15.545px] text-left ${panelCardClassName}`;

// 받기 전 PT 내역 카드 자리 수
const skeletonLessonCount = 3;

// PT 내역 카드 제목('11회차, 하체')과 둘째 줄('5월 12일 / 총 6,840 kg')을 잇는 글자. Figma 는 가운뎃점이지만 쓰지 않고 트레이너앱 회원 상세와 같은 글자로 쓴다
// 이름 옆 '11번째 이용중' 은 회차 뒤에 상태가 붙는 글자라 이 상수를 쓰지 않고 공백으로 잇는다 (대표연동-13, 사용자 지시 12-08)
// 수업일지 패널의 이름 줄('11회차, 하체')도 같은 글자로 잇는다
export const lessonTitleSeparator = ', ';
const lessonSummarySeparator = ' / ';

// isOpen: 열림, onClose: 닫기(뒤로)
// centerTrainer: 고른 트레이너 행 (CenterTrainer), trainerUser: 고른 회원 카드 (TrainerUser. 처음 열기 전이면 null)
// onOpenMessage(centerUser): 메시지를 누를 때 (회원 명부 행 {id, name}), onOpenJournal(lesson): PT 내역 카드를 누를 때, onOpenRoutines: 작성된 루틴 확인을 누를 때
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
    // 다른 회원을 고르면 새 값을 받을 때까지 이전 회원 값(keepPreviousData) 대신 자리를 그린다
    const isDetailLoading = detailQuery.isLoading || detailQuery.isPlaceholderData;
    const detail = !isDetailLoading && detailQuery.data !== undefined ? detailQuery.data : null;
    const isLessonsLoading = lessonsQuery.isLoading || lessonsQuery.isPlaceholderData;
    const lessons = !isLessonsLoading && lessonsQuery.data !== undefined ? lessonsQuery.data : null;

    return (
        <SidePanel
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-transparent"
            labelledBy={titleId}
            panelClassName={detailPanelClassName}
            resetScrollOnOpen
        >
            <div className={detailPanelBodyClassName}>
                <OwnerPanelTitleRow titleId={titleId} title="회원 상세" onBack={onClose}/>

                {/* 이름은 API 값이라 한 줄로 두고 길면 말줄임한다 */}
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
                        {/* PROT / Icon Button (Kind=Icon Button 47). 다크 시안은 바탕이 surface/elevated 이고 아이콘은 같은 그림이다 */}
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
                    {/* 메모는 줄바꿈을 살려 그대로 보여 주고 긴 낱말은 카드 안에서 줄을 바꾼다 */}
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

                {detail?.upcoming_lessons?.length > 0 && <UpcomingLessonSection lessons={detail.upcoming_lessons} titleClassName={sectionTitleClassName} cardClassName={panelCardClassName}/>}

                {/* Figma 코칭 메모 묶음 상자는 카드보다 0.76px 아래까지 있어서, 다음 묶음은 카드 아래 끝에서 37.155px 떨어져 있다 */}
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
                                    {/* 회차와 날짜는 API 값이라 한 줄로 두고 길면 말줄임한다 */}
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
                        {/* 목록 아래 끝까지 내리면 다음 페이지를 받는다 */}
                        {lessons !== null && <li><InfinitePagination hasNextPage={lessonsQuery.hasNextPage} isFetchingNextPage={lessonsQuery.isFetchingNextPage} fetchNextPage={lessonsQuery.fetchNextPage}/></li>}
                    </ul>
                </section>
            </div>
        </SidePanel>
    );
}
