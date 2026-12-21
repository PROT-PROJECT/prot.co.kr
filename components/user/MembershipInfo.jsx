'use client';

import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import useCurrentMembershipQuery from "@/hooks/useCurrentMembershipQuery";
import ptTicketsApi from "@/lib/api/ptTicketsApi";
import {countDaysBetween, formatDate} from "@/lib/util/utils";

const activeBadgeColorClassName = 'bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';
const expiredBadgeColorClassName = 'bg-[var(--prot-light-text-tertiary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-border-default)] dark:text-[color:var(--prot-dark-text-secondary)]';

const sectionTitleClassName = 'ml-[4px] font-extrabold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const ptTextClassName = 'text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]';

const membershipCardClassName = 'mt-[9.33px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[12.67px] pr-[15.67px] pb-[12.99px] pl-[15.66px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

const membershipPeriodRowClassName = 'mt-[4px] flex items-start justify-between gap-[8px]';

const formatPeriod = (startDate, endDate) => `${formatDate(startDate, '.')} ~ ${formatDate(endDate, '.')}`;

const getElapsedPercent = (membership) => {
    const totalDays = countDaysBetween(membership.started_on, membership.ended_on);
    if (totalDays === 0) return 100;

    return Math.min(100, (totalDays - membership.remaining_days) / totalDays * 100);
};

export default function MembershipInfo() {
    return (
        <main className="px-[20px]">
            <section className="mt-[16.67px]">
                <h2 className={sectionTitleClassName}>잔여 PT</h2>
                <PtTicketCard/>
            </section>

            <section className="mt-[30.66px]">
                <h2 className={sectionTitleClassName}>이용 중인 회원권</h2>
                <MembershipCard/>
            </section>
        </main>
    );
}

function PtTicketCard() {
    const {data: ptTicket, isLoading, isError} = useQuery({
        queryKey: ['pt-tickets', 'current'],
        queryFn: () => ptTicketsApi.current().then(res => res.data.data),
    });

    if (isLoading) return <PtTicketCardSkeleton/>;

    if (isError) return null;

    if (ptTicket === null) {
        return <EmptyNotice className="mt-[8.67px] ml-[4px]">남은 PT 이용권이 없어요</EmptyNotice>;
    }

    return (
        <div className="relative isolate mt-[8.67px] overflow-clip rounded-[18px] bg-[var(--prot-color-brand-primary)] px-[20px] pt-[15px] pb-[16.34px] dark:bg-[var(--prot-dark-background-secondary)]">
            <div className="absolute -top-[30px] -right-[30px] -z-10 size-[140px] rounded-[140px] bg-[var(--prot-color-surface-default-alpha-10)] dark:bg-[var(--prot-dark-surface-elevated)]"/>
            <p className={`font-bold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] dark:opacity-85 ${ptTextClassName}`}>{ptTicket.name}</p>
            <div className="mt-[0.66px] flex items-start">
                <span className={`min-w-[60px] flex-none font-extrabold whitespace-nowrap text-[length:var(--prot-display-fontsize)] leading-[var(--prot-display-lineheight)] ${ptTextClassName}`}>{ptTicket.remaining_count}</span>
                <span className={`mt-[16.34px] ml-[8px] flex-none font-extrabold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] dark:opacity-70 ${ptTextClassName}`}>{`/ ${ptTicket.lesson_count}회`}</span>
            </div>
            <div className="mt-[13.67px] h-[6px] overflow-clip rounded-[6px] bg-[var(--prot-color-surface-default-alpha-18)] dark:bg-[var(--prot-dark-surface-elevated)]">
                <div className="h-full rounded-[6px] bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]" style={{width: `${ptTicket.remaining_count / ptTicket.lesson_count * 100}%`}}/>
            </div>
            <p className={`mt-[7px] font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] dark:opacity-90 ${ptTextClassName}`}>{formatPeriod(ptTicket.started_on, ptTicket.expired_on)}</p>
        </div>
    );
}

function MembershipCard() {
    const {data: membership, isLoading, isError} = useCurrentMembershipQuery({skipAlert: true});

    if (isLoading) return <MembershipCardSkeleton/>;

    if (isError) return null;

    if (membership === null) {
        return <EmptyNotice className="mt-[9.33px] ml-[4px]">이용 중인 회원권이 없어요</EmptyNotice>;
    }

    return (
        <div className={membershipCardClassName}>
            <div className="flex items-start gap-[8px]">
                <div className="min-w-0 flex-1">
                    <p className="font-bold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{`${membership.center.name}, ${membership.months}개월`}</p>
                    <p className="-mt-[1.33px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{membership.name}</p>
                </div>
                <span className={`mt-[3px] flex-none rounded-[var(--prot-shared-cornerradius-8,8px)] px-[5.615px] py-[1.335px] text-center font-extrabold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${membership.is_active === 1 ? activeBadgeColorClassName : expiredBadgeColorClassName}`}>{membership.is_active === 1 ? '이용중' : '만료'}</span>
            </div>
            <div className="mt-[8px] h-[6px] overflow-clip rounded-[var(--prot-shared-cornerradius-6,6px)] bg-[var(--prot-color-supporting-eef1f7)] dark:bg-[var(--prot-dark-surface-elevated)]">
                <div className="h-full rounded-[var(--prot-shared-cornerradius-6,6px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]" style={{width: `${getElapsedPercent(membership)}%`}}/>
            </div>
            <div className={membershipPeriodRowClassName}>
                <span className="min-w-0 font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{formatPeriod(membership.started_on, membership.ended_on)}</span>
                {membership.is_active === 1 && (
                    <span className="flex-none font-bold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{`${membership.remaining_days}일 남음`}</span>
                )}
            </div>
        </div>
    );
}

function PtTicketCardSkeleton() {
    return (
        <div aria-busy="true" className="mt-[8.67px]">
            <Skeleton className="h-[134.67px] rounded-[18px]"/>
        </div>
    );
}

function MembershipCardSkeleton() {
    return (
        <div aria-busy="true" className={membershipCardClassName}>
            <div className="flex items-start gap-[8px]">
                <div className="flex min-w-0 flex-1 flex-col">
                    <Skeleton className="my-[3px] h-[12px] w-[130px] max-w-full rounded-[4px]"/>
                    <Skeleton className="mt-[2.67px] mb-[4px] h-[18px] w-[110px] max-w-full rounded-[4px]"/>
                </div>
                <Skeleton className="mt-[3px] h-[20.67px] w-[47px] flex-none rounded-[var(--prot-shared-cornerradius-8,8px)]"/>
            </div>
            <Skeleton className="mt-[8px] h-[6px] rounded-[var(--prot-shared-cornerradius-6,6px)]"/>
            <div className={membershipPeriodRowClassName}>
                <Skeleton className="my-[3px] h-[14px] w-[160px] min-w-0 rounded-[4px]"/>
                <Skeleton className="my-[3px] h-[14px] w-[64px] flex-none rounded-[4px]"/>
            </div>
        </div>
    );
}
