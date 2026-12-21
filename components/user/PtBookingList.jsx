'use client';

import Link from "next/link";
import {useInfiniteQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import {EmptyNoticeWithLink} from "@/components/app/EmptyNoticeLink";
import Skeleton from "@/components/app/Skeleton";
import {getPtBookingView} from "@/components/user/BookingDetailParts";
import useCancelPendingBooking from "@/hooks/useCancelPendingBooking";
import useOpenUserConversation from "@/hooks/useOpenUserConversation";
import ptBookingsApi from "@/lib/api/ptBookingsApi";
import {FormatPtBookingStatus, PtBookingStatus} from "@/enums/statuses";
import {formatMonthDayWeekday, formatTime, getNextPageParam, getTotal} from "@/lib/util/utils";

const ptBookingsQueryKey = ['pt-bookings'];

const cardClassName = 'pt-[15.605px] pb-[11.47px] rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const listClassName = 'mt-[21.859px] flex flex-col gap-[14.005px] pr-[20.009px] pl-[19.996px]';

const badgeRowClassName = 'flex items-start justify-between gap-[8px] pr-[15.594px] pl-[12.041px]';

const productClassName = 'flex h-[32px] min-w-0 items-center rounded-[7.706px] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-canvas)] px-[7.037px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const statusClassName = 'mt-[2.601px] flex-none rounded-[var(--prot-shared-cornerradius-7-706177234649658,7.706px)] px-[7.239px] py-[1.476px] font-bold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const trainerRowClassName = 'mt-[5.149px] px-[15.617px]';

const trainerNameClassName = 'truncate font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const scheduleRowClassName = 'mt-[4.001px] flex items-start px-[15.617px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const actionRowClassName = 'mt-[12.565px] flex justify-end gap-[16px] border-t-[0.55px] border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[10.159px] pr-[15.034px] dark:border-[var(--prot-dark-border-default)]';

const actionClassName = 'relative cursor-pointer whitespace-nowrap before:absolute before:-inset-x-[8px] before:-inset-y-[10px] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)]';

const statusColorClassNames = {
    [PtBookingStatus.ACCEPTED]: 'bg-[var(--prot-color-supporting-e4f6ec)] text-[color:var(--prot-color-supporting-18a957)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-feedback-success)]',
    [PtBookingStatus.PENDING]: 'bg-[var(--prot-color-supporting-fbf0da)] text-[color:var(--prot-color-supporting-e0930b)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]',
    [PtBookingStatus.REJECTED]: 'bg-[var(--prot-color-supporting-f8e1dd)] text-[color:var(--prot-color-supporting-c0271c)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]',
    [PtBookingStatus.CANCELED]: 'bg-[var(--prot-color-surface-canvas)] text-[color:var(--prot-light-text-tertiary)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]',
};

const statusBadgeLabels = {
    pending: FormatPtBookingStatus[PtBookingStatus.PENDING],
    confirmed: FormatPtBookingStatus[PtBookingStatus.ACCEPTED],
};
const statusBadgeColorStatuses = {
    start_passed: PtBookingStatus.CANCELED,
    pending: PtBookingStatus.PENDING,
    rejected: PtBookingStatus.REJECTED,
    canceled: PtBookingStatus.CANCELED,
    lesson_canceled: PtBookingStatus.CANCELED,
    in_progress: PtBookingStatus.ACCEPTED,
    completed: PtBookingStatus.ACCEPTED,
    confirmed: PtBookingStatus.ACCEPTED,
};

const acceptedActionClassName = `font-semibold text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)] ${actionClassName}`;
const pendingActionClassName = `font-medium text-[color:var(--prot-light-text-secondary)] disabled:cursor-default dark:text-[color:var(--prot-dark-text-secondary)] ${actionClassName}`;
const rejectedActionClassName = `font-semibold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)] ${actionClassName}`;

const SKELETON_CARD_COUNT = 3;

function ClockIcon() {
    return (
        <span className="relative mt-[2.781px] size-[14.998px] flex-none">
            <ThemeImg className="absolute top-[1.562px] left-[1.562px]" src="/images/user-pt/icon_request_clock_circle.svg" darkSrc="/images/user-pt/icon_request_clock_circle_dark.svg" width={11.8735} height={11.8735} alt=""/>
            <ThemeImg className="absolute top-[3.749px] left-[6.873px]" src="/images/user-pt/icon_request_clock_hand.svg" darkSrc="/images/user-pt/icon_request_clock_hand_dark.svg" width={3.31218} height={5.74938} alt=""/>
        </span>
    );
}

export default function PtBookingList() {
    const {data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ptBookingsQueryKey,
        queryFn: ({pageParam}) => ptBookingsApi.index({page: pageParam}).then(res => res.data),
        initialPageParam: 1,
        getNextPageParam,
        staleTime: 0,
    });

    if (isLoading) return <PtBookingListSkeleton/>;

    if (isError && data === undefined) return null;

    if (getTotal(data) === 0) {
        return <EmptyNoticeWithLink className="mt-[21.859px]" notice="아직 신청 내역이 없어요" href="/trainers" linkLabel="트레이너 찾기" isCentered/>;
    }

    return (
        <>
            <ul className={listClassName}>
                <InfiniteList data={data} renderer={ptBooking => <PtBookingCard key={ptBooking.id} ptBooking={ptBooking}/>}/>
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}

const canceledViewKinds = ['canceled', 'lesson_canceled'];

function PtBookingCard({ptBooking}) {
    const bookingView = getPtBookingView(ptBooking);
    const statusLabel = statusBadgeLabels[bookingView.kind] ?? bookingView.chip.label;

    return (
        <li className={cardClassName}>
            <div className={badgeRowClassName}>
                <span className={productClassName}>
                    <span className="min-w-0 truncate">{ptBooking.product_name}</span>
                </span>
                <span className={`${statusClassName} ${statusColorClassNames[statusBadgeColorStatuses[bookingView.kind]]}`}>{statusLabel}</span>
            </div>
            <h2 className={`${trainerRowClassName} ${trainerNameClassName}`}>{`${ptBooking.trainer.name} 트레이너`}</h2>
            <div className={scheduleRowClassName}>
                <ClockIcon/>
                <span className="ml-[6px] min-w-0 truncate">{`${formatMonthDayWeekday(ptBooking.scheduled_started_at)} ${formatTime(ptBooking.scheduled_started_at)}`}</span>
            </div>
            {!canceledViewKinds.includes(bookingView.kind) && (
                <div className={actionRowClassName}>
                    <PtBookingAction ptBooking={ptBooking}/>
                </div>
            )}
        </li>
    );
}

function PtBookingAction({ptBooking}) {
    const {cancel: cancelPending, isCanceling} = useCancelPendingBooking(ptBooking.id);

    const openConversation = useOpenUserConversation();
    const isOpeningConversation = openConversation.isPending || openConversation.isSuccess;

    if (ptBooking.status === PtBookingStatus.REJECTED) {
        return <button type="button" onClick={() => openConversation.mutate(ptBooking.trainer_id)} disabled={isOpeningConversation} className={`disabled:cursor-default ${rejectedActionClassName}`}>문의하기</button>;
    }

    return (
        <>
            {ptBooking.is_reschedulable === 1 && <Link href={`/pt/requests/${ptBooking.id}/reschedule`} className={pendingActionClassName}>변경하기</Link>}
            {ptBooking.is_cancelable === 1 && (ptBooking.status === PtBookingStatus.ACCEPTED ? (
                <Link href={`/pt/requests/${ptBooking.id}/cancel`} className={pendingActionClassName}>취소하기</Link>
            ) : (
                <button type="button" onClick={cancelPending} disabled={isCanceling} className={pendingActionClassName}>취소하기</button>
            ))}
            {ptBooking.status === PtBookingStatus.ACCEPTED && <Link href={`/pt/requests/${ptBooking.id}`} className={acceptedActionClassName}>일정보기</Link>}
        </>
    );
}

function PtBookingListSkeleton() {
    return (
        <ul aria-busy="true" className={listClassName}>
            {Array.from({length: SKELETON_CARD_COUNT}, (_, index) => (
                <li key={index} className={cardClassName}>
                    <div className={badgeRowClassName}>
                        <Skeleton className="h-[32px] w-[61px] rounded-[7.706px]"/>
                        <Skeleton className="mt-[2.601px] h-[20.952px] w-[33px] flex-none rounded-[var(--prot-shared-cornerradius-7-706177234649658,7.706px)]"/>
                    </div>
                    <div className={`${trainerRowClassName} py-[4px]`}>
                        <Skeleton className="h-[16px] w-[110px] rounded-[4px]"/>
                    </div>
                    <div className={scheduleRowClassName}>
                        <ClockIcon/>
                        <div className="ml-[6px] py-[3px]">
                            <Skeleton className="h-[14px] w-[120px] rounded-[4px]"/>
                        </div>
                    </div>
                    <div className={actionRowClassName}>
                        <div className="py-[4px]">
                            <Skeleton className="h-[16px] w-[56px] rounded-[4px]"/>
                        </div>
                    </div>
                </li>
            ))}
        </ul>
    );
}
