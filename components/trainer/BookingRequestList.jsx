'use client';

import {useState} from "react";
import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import BookingRequestSheet from "@/components/trainer/BookingRequestSheet";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import trainerPtBookingsApi from "@/lib/api/trainer/trainerPtBookingsApi";
import {FormatPtBookingStatus, LessonStatus, PtBookingStatus} from "@/enums/statuses";
import {formatMonthDay, getNextPageParam, getTotal} from "@/lib/util/utils";

const pendingForm = {is_responded: 0};

const respondedForm = {is_responded: 1};

const resultClassNames = {
    [PtBookingStatus.ACCEPTED]: 'font-bold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]',
    [PtBookingStatus.REJECTED]: 'font-bold text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-brand-primary)]',
    [PtBookingStatus.CANCELED]: 'font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]',
};

const trainerBookingResultLabels = {...FormatPtBookingStatus, [PtBookingStatus.REJECTED]: '미승인'};

export const getTrainerBookingStatusLabel = (booking) => {
    if (booking.status === PtBookingStatus.PENDING) return '승인 대기';
    if (booking.status === PtBookingStatus.ACCEPTED && booking.lesson_status === LessonStatus.CANCELED) return FormatPtBookingStatus[PtBookingStatus.CANCELED];
    if (booking.status === PtBookingStatus.ACCEPTED && booking.lesson_status === LessonStatus.IN_PROGRESS) return '수업 중';
    if (booking.status === PtBookingStatus.ACCEPTED && booking.lesson_status === LessonStatus.COMPLETED) return '수업 완료';

    return trainerBookingResultLabels[booking.status];
};

const getResultClassName = (booking) => resultClassNames[booking.status === PtBookingStatus.ACCEPTED && booking.lesson_status === LessonStatus.CANCELED ? PtBookingStatus.CANCELED : booking.status];

const sectionTitleClassName = 'pl-[8px] font-extrabold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const cardClassName = 'flex h-[69.712px] items-start justify-between gap-[12px] rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[11.607px] pr-[20.047px] pl-[15.607px] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const pendingListClassName = 'mt-[8px] flex flex-col gap-[8px]';

const respondedListClassName = 'mt-[8.43px] flex flex-col gap-[8px]';

function RequestSummary({booking}) {
    return (
        <span className="flex min-w-0 flex-col">
            <span className="truncate font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{booking.center_user.name}</span>
            <span className={`-mt-[1.28px] truncate font-normal ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{`${formatMonthDay(booking.created_at)} 신청`}</span>
        </span>
    );
}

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

function RequestListSkeleton({rowCount, className}) {
    return (
        <ul aria-busy="true" className={className}>
            {Array.from({length: rowCount}, (_, index) => <RequestCardSkeleton key={index}/>)}
        </ul>
    );
}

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
    const [selectedBooking, setSelectedBooking] = useState(null);
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const pending = useBookingRequests(pendingForm, canLoadCenterData);
    const responded = useBookingRequests(respondedForm, canLoadCenterData);

    const openSheet = (booking) => {
        setSelectedBooking(booking);
        setIsSheetOpen(true);
    };

    const isPendingListLoading = !isChecked || (hasCenter && pending.data === undefined && !pending.isError);
    const isRespondedListLoading = !isChecked || (hasCenter && responded.data === undefined && !responded.isError);

    return (
        <main className="px-[20px]">
            <section className="mt-[30.99px]">
                <h2 className={`${sectionTitleClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]`}>{pending.data === undefined ? '승인 대기' : `승인 대기 ${getTotal(pending.data)}`}</h2>
                {isPendingListLoading && <RequestListSkeleton rowCount={2} className={pendingListClassName}/>}
                {isChecked && !hasCenter && <NoCenterNotice className="mt-[8px] pl-[8px]"/>}
                {!isPendingListLoading && hasCenter && pending.data !== undefined && (getTotal(pending.data) === 0 ? (
                    <EmptyNotice className="mt-[8px] pl-[8px]">응답할 신청이 없어요</EmptyNotice>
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

            <section className="mt-[31.58px]">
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
                                    <span className={`mt-[12px] flex-none whitespace-nowrap ${bodySmallClassName} ${getResultClassName(booking)}`}>{getTrainerBookingStatusLabel(booking)}</span>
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
