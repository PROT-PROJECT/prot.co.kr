'use client';

import Link from "next/link";
import Skeleton from "@/components/app/Skeleton";
import useTrainerHomeQuery from "@/hooks/useTrainerHomeQuery";
import useTrainerSettlementQuery from "@/hooks/useTrainerSettlementQuery";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import useTrainerPendingBookingCountQuery from "@/hooks/useTrainerPendingBookingCountQuery";
import useTrainerTodayLessonsQuery from "@/hooks/useTrainerTodayLessonsQuery";

const summaryCardClassName = 'flex min-w-0 flex-col gap-[var(--prot-shared-itemspacing-2,2px)] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[11.667px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

const countClassName = 'pt-[var(--prot-shared-paddingtop-4,4px)] font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

function SummaryCard({card}) {
    return (
        <Link href={card.href} className={`${summaryCardClassName} cursor-pointer`}>
            <span className={`font-semibold ${captionClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{card.label}</span>
            {card.isError && <span aria-hidden="true" className={countClassName}>&nbsp;</span>}
            {!card.isError && (card.count === null
                ? <span className="pt-[var(--prot-shared-paddingtop-4,4px)]"><Skeleton className="my-[4px] h-[24px] w-[28px] rounded-[6px]"/></span>
                : <span className={countClassName}>{card.count}</span>)}
            {card.description === null
                ? <Skeleton className="my-[3px] h-[12px] w-[36px] rounded-[4px]"/>
                : <span className={`font-normal ${captionClassName} text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{card.description}</span>}
        </Link>
    );
}

export default function TrainerHomeSummary() {
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data: todayLessons, isError: isTodayError} = useTrainerTodayLessonsQuery(canLoadCenterData);
    const {data: pendingBookingCount, isError: isPendingError} = useTrainerPendingBookingCountQuery(canLoadCenterData);
    const {data: home, isError: isHomeError} = useTrainerHomeQuery();
    const {data: settlement, isError: isSettlementError} = useTrainerSettlementQuery();

    const getCenterCount = (receivedCount) => {
        if (!isChecked) return null;
        if (!hasCenter) return 0;
        return receivedCount;
    };
    const todayCounts = todayLessons === undefined ? undefined : todayLessons.pages[0].counts;
    const todayCount = getCenterCount(todayCounts === undefined ? null : todayCounts.total);
    const completedCount = getCenterCount(todayCounts === undefined ? null : todayCounts.completed);

    const cards = [
        {key: 'today', label: '오늘 PT', count: todayCount, description: completedCount === null ? null : `${completedCount} 완료`, href: '/trainer/schedule/all', isError: isTodayError},
        {key: 'pending', label: '승인 대기', count: getCenterCount(pendingBookingCount === undefined ? null : pendingBookingCount), description: '요청 보기', href: '/trainer/schedule/requests', isError: isPendingError},
        {key: 'inquiry', label: '문의', count: home === undefined ? null : home.unread_conversation_count, description: '응답', href: '/trainer/messages', isError: isHomeError},
        {key: 'month', label: '이번달', count: settlement === undefined ? null : settlement.lesson_count, description: '회', href: '/trainer/mypage/settlement', isError: isSettlementError},
    ].map(card => (card.isError ? {...card, description: card.description ?? ''} : card));

    return (
        <div aria-busy={cards.some(card => card.count === null && !card.isError) ? 'true' : undefined} className="mt-[19.99px] grid grid-cols-4 gap-x-[8px] px-[20px]">
            {cards.map(card => <SummaryCard key={card.key} card={card}/>)}
        </div>
    );
}
