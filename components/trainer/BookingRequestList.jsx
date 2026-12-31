'use client';

import {useEffect, useState} from "react";
import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import BookingRequestSheet from "@/components/trainer/BookingRequestSheet";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import TrainerChangeRequests from "@/components/trainer/TrainerChangeRequests";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import trainerPtBookingsApi from "@/lib/api/trainer/trainerPtBookingsApi";
import {FormatPtBookingStatus, LessonStatus, PtBookingStatus} from "@/enums/statuses";
import {formatMonthDayTime, getNextPageParam, getTotal} from "@/lib/util/utils";

// 수업 예약 승인 신청 목록의 승인 대기, 처리 내역 카드와 요청 상세 바텀시트. Figma 수정본 수업 예약 승인 · 신청 목록(1:9779, 예전 PT 예약 신청 · 목록), 다크(31:29952)
// 제목은 '승인 대기 2'(대기 수), '처리 내역', 카드 날짜는 수업 일시 '5월 14일 19:00', 카드 오른쪽 문구는 [요청 보기]
// 빈 승인 대기와 처리 결과 글자는 Figma 19 예약 처리 내역, 승인 마감으로 끝난 신청의 '신청 종료' 는 Figma 23 이다
// 승인 대기 카드(PROT / Card Kind=Content 91)의 [요청 보기]가 요청 상세(1:9874) 바텀시트를 띄운다
//   Figma 는 [요청 보기]에 연결을 걸지 않았지만 목록 위에 시트가 뜬 모습(1:10574)이 있어 [요청 보기]가 띄운다
// 처리 내역 카드(Kind=Request 101)의 결과(거절, 승인, 취소, 신청 종료)는 결과 표시라 누를 수 없다
// 목록: GET /api/trainer/pt-bookings?is_responded=0 (승인 대기), is_responded=1 (처리 내역) 두 무한 목록 (설계 07 화면별 API 72)
// 회원이 새로 신청하거나 취소할 수 있어 들어올 때마다 다시 받는다 (staleTime 0)
// 카드 값: 이름은 신청 회원(center_user.name), 날짜는 수업 일시(scheduled_started_at). 요청 상세는 고른 신청 값을 그대로 넘긴다 (73, 열 때 API 없음)
// 이름, 날짜는 API 값이라 한 줄로 두고 길면 말줄임한다
// 지금 센터가 없으면 서버가 거절해서 부르지 않는다 (useTrainerCenterStatus)

const pendingForm = {is_responded: 0};

const respondedForm = {is_responded: 1};

const resultClassName = 'font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const trainerBookingResultLabels = {...FormatPtBookingStatus, [PtBookingStatus.REJECTED]: '거절'};

// 처리 내역 결과와 수업 예약 승인 화면 상태 칩 글자 (TrainerBookingApproval). 승인 대기만 Figma 에 있고 나머지는 처리 내역 글자다
// 승인된 신청도 대표 환불, 관리자 처리로 수업이 취소되거나 수업이 진행, 완료될 수 있어 수업 상태(lesson_status)로 나눈다 (정해야할것 트레이너-16)
export const getTrainerBookingStatusLabel = (booking) => {
    if (booking.status === PtBookingStatus.PENDING) return '승인 대기';
    if (booking.is_expired === 1) return '신청 종료';
    if (booking.status === PtBookingStatus.ACCEPTED && booking.lesson_status === LessonStatus.CANCELED) return FormatPtBookingStatus[PtBookingStatus.CANCELED];
    if (booking.status === PtBookingStatus.ACCEPTED && booking.lesson_status === LessonStatus.IN_PROGRESS) return '수업 중';
    if (booking.status === PtBookingStatus.ACCEPTED && booking.lesson_status === LessonStatus.COMPLETED) return '수업 완료';

    return trainerBookingResultLabels[booking.status];
};

const sectionTitleClassName = 'pl-[8px] font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

// 테두리 0.963px 안쪽 여백. 이름(24px)과 날짜(20px)는 Figma 처럼 1.28px 겹친다. 오른쪽 문구는 이름보다 12px 아래에 있다
const cardClassName = 'flex h-[69.712px] items-start justify-between gap-[12px] rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[11.607px] pr-[20.047px] pl-[15.607px] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const pendingListClassName = 'mt-[8px] flex flex-col gap-[8px]';

const respondedListClassName = 'mt-[8.43px] flex flex-col gap-[8px]';

function RequestSummary({booking}) {
    return (
        <span className="flex min-w-0 flex-col">
            <span className="truncate font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{booking.center_user.name}</span>
            <span className={`-mt-[1.28px] truncate font-normal ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{formatMonthDayTime(booking.scheduled_started_at)}</span>
        </span>
    );
}

// 로딩 중 카드. 이름(16px 글자, 24px 줄)과 날짜(14px 글자, 20px 줄) 자리를 막대로 그린다
function RequestCardSkeleton() {
    return (
        <li className={cardClassName}>
            <span className="flex min-w-0 flex-col">
                <Skeleton className="my-[4px] h-[16px] w-[56px] rounded-[4px]"/>
                <Skeleton className="mt-[1.72px] mb-[3px] h-[14px] w-[83px] rounded-[4px]"/>
            </span>
        </li>
    );
}

// rowCount: 자리 카드 수 (Figma 응답 대기 2개, 응답 완료 1개)
function RequestListSkeleton({rowCount, className}) {
    return (
        <ul aria-busy="true" className={className}>
            {Array.from({length: rowCount}, (_, index) => <RequestCardSkeleton key={index}/>)}
        </ul>
    );
}

// 신청 목록 한 묶음. form: 목록 조건 (is_responded), canLoad: 지금 센터를 확인했는지
function useBookingRequests(form, canLoad) {
    return useInfiniteQuery({
        queryKey: ['trainer', 'pt-bookings', form],
        queryFn: ({pageParam}) => trainerPtBookingsApi.index({...form, page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: canLoad,
        staleTime: 0,
    });
}

export default function BookingRequestList() {
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    // 닫는 전환 동안 시트 내용이 남게 고른 신청은 지우지 않는다
    const [selectedBooking, setSelectedBooking] = useState(null);
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const pending = useBookingRequests(pendingForm, canLoadCenterData);
    const responded = useBookingRequests(respondedForm, canLoadCenterData);

    const openSheet = (booking) => {
        setSelectedBooking(booking);
        setIsSheetOpen(true);
    };

    // 센터를 확인하는 동안과 목록을 받기 전에는 자리를 그린다. 실패 문구는 axiosInstance 가 알림이나 오류 화면으로 띄운다
    const isPendingListLoading = !isChecked || (hasCenter && pending.data === undefined && !pending.isError);
    const isRespondedListLoading = !isChecked || (hasCenter && responded.data === undefined && !responded.isError);
    const isListReady = !isPendingListLoading && !isRespondedListLoading;

    // 다른 화면에서 #responded 로 오면 위 목록을 받은 뒤 처리 내역 위치를 다시 맞춘다
    useEffect(() => {
        if (isListReady && window.location.hash === '#responded') document.getElementById('responded')?.scrollIntoView();
    }, [isListReady]);

    return (
        <main className="px-[20px]">
            {canLoadCenterData && <TrainerChangeRequests className="mt-[24px]"/>}
            <section className="mt-[30.99px]">
                <h2 className={`${sectionTitleClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]`}>{pending.data === undefined ? '승인 대기' : `승인 대기 ${getTotal(pending.data)}`}</h2>
                {isPendingListLoading && <RequestListSkeleton rowCount={2} className={pendingListClassName}/>}
                {isChecked && !hasCenter && <NoCenterNotice className="mt-[8px] pl-[8px]"/>}
                {!isPendingListLoading && hasCenter && pending.data !== undefined && (getTotal(pending.data) === 0 ? (
                    <p className={`mt-[31px] pb-[18px] text-center font-normal ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>대기 중인 예약 요청이 없어요.</p>
                ) : (
                    <>
                        <ul className={pendingListClassName}>
                            <InfiniteList data={pending.data} renderer={booking => (
                                <li key={booking.id} className={cardClassName}>
                                    <RequestSummary booking={booking}/>
                                    <button type="button" aria-haspopup="dialog" onClick={() => openSheet(booking)} className={`relative mt-[12px] flex-none cursor-pointer font-semibold whitespace-nowrap touch-target ${bodySmallClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]`}>요청 보기</button>
                                </li>
                            )}/>
                        </ul>
                        <InfinitePagination hasNextPage={pending.hasNextPage} isFetchingNextPage={pending.isFetchingNextPage} fetchNextPage={pending.fetchNextPage}/>
                    </>
                ))}
            </section>

            <section id="responded" className="mt-[31.58px] scroll-mt-[env(safe-area-inset-top)]">
                <h2 className={`${sectionTitleClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>처리 내역</h2>
                {isRespondedListLoading && <RequestListSkeleton rowCount={1} className={respondedListClassName}/>}
                {!isRespondedListLoading && hasCenter && responded.data !== undefined && (getTotal(responded.data) === 0 ? (
                    <EmptyNotice className="mt-[8.43px] pl-[8px]">응답한 신청이 없어요</EmptyNotice>
                ) : (
                    <>
                        <ul className={respondedListClassName}>
                            <InfiniteList data={responded.data} renderer={booking => (
                                <li key={booking.id} className={cardClassName}>
                                    <RequestSummary booking={booking}/>
                                    {/* 결과는 승인, 반려와 승인 뒤 회원이 취소한 신청의 취소다 (설계 07 상태 흐름). 승인된 신청은 수업 상태(취소, 수업 중, 수업 완료)를 수업 예약 승인 화면과 같게 쓴다 */}
                                    <span className={`mt-[12px] flex-none whitespace-nowrap ${bodySmallClassName} ${resultClassName}`}>{getTrainerBookingStatusLabel(booking)}</span>
                                </li>
                            )}/>
                        </ul>
                        <InfinitePagination hasNextPage={responded.hasNextPage} isFetchingNextPage={responded.isFetchingNextPage} fetchNextPage={responded.fetchNextPage}/>
                    </>
                ))}
            </section>

            <BookingRequestSheet isOpen={isSheetOpen} onClose={() => setIsSheetOpen(false)} booking={selectedBooking}/>
        </main>
    );
}
