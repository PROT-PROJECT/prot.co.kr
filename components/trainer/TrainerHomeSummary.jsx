'use client';

import Link from "next/link";
import Skeleton from "@/components/app/Skeleton";
import useTrainerHomeQuery from "@/hooks/useTrainerHomeQuery";
import useTrainerSettlementQuery from "@/hooks/useTrainerSettlementQuery";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import useTrainerPendingBookingCountQuery from "@/hooks/useTrainerPendingBookingCountQuery";
import useTrainerTodayLessonsQuery from "@/hooks/useTrainerTodayLessonsQuery";

// 트레이너앱 홈(1:10657) 요약 카드 네 개 (03 화면별 API). Figma 프로토타입 연결은 없다
// 수정본은 승인 대기 카드 아래 글자를 'PT' 에서 '요청 보기' 로 바꿨다 (예약 승인 대기 · 요청 보기 1:10678)
// 오늘 PT, 승인 대기, 이번달은 같은 내용을 보여 주는 화면이 Figma 에 있어서 그 화면으로 링크한다
//   오늘 PT: 전체일정(1:11007, 그날 일정과 완료 수), 승인 대기: PT 예약 신청 목록(1:9779), 이번달: 이번달 PT 결제·정산 현황(1:8810)
//   문의는 트레이너앱에 문의 화면이 없고 숫자가 읽지 않은 대화 수라서 메시지 대화 목록(1:10980, /trainer/messages)으로 링크한다 (사용자 지시 12-11. 전에는 누를 수 없는 카드였다)
// 값: 오늘 PT 는 오늘 수업 목록의 counts.total 과 counts.completed, 승인 대기는 응답 대기 신청 수(GET /api/trainer/pt-bookings?is_responded=0 의 meta.total),
//   문의는 읽지 않은 대화 수(GET /api/trainer/home), 이번달은 이번달 PT 수(GET /api/trainer/settlement 의 lesson_count)
// 지금 센터가 없으면 수업, 신청 API 가 거절해서 부르지 않고 0 으로 그린다 (홈, 이번달 API 는 센터가 없으면 0 을 준다)
// 승인 대기 수는 일정 화면 수업 예약 승인 아이콘의 점과 같은 쿼리다 (useTrainerPendingBookingCountQuery)

// PROT/Elevation/Level 6 그림자. 다크 시안은 회색 카드에 그림자가 없다
// 테두리가 있는 상자라 출력의 여백 대체값(12.667px)에 테두리가 더해져 있어서 변수 이름의 값(11.667px)을 쓴다
const summaryCardClassName = 'flex min-w-0 flex-col gap-[var(--prot-shared-itemspacing-2,2px)] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[11.667px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

const captionClassName = 'text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)]';

// 숫자 자리 (24px 글자, 32px 줄, 위 여백 4px). 로딩 중에는 같은 자리에 막대를 그린다
const countClassName = 'pt-[var(--prot-shared-paddingtop-4,4px)] font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// card: {key, label, count, description, href, isError}. count, description 이 null 이면 아직 받지 못한 값이라 막대로 그린다
// 받기에 실패한 카드(isError)는 막대 대신 숫자 자리를 비워 둔다 (실패 문구는 axiosInstance 가 띄운다)
function SummaryCard({card}) {
    return (
        <Link href={card.href} className={`${summaryCardClassName} cursor-pointer`}>
            <span className={`font-semibold ${captionClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{card.label}</span>
            {/* 다크 시안은 숫자가 강조색이 아니라 기본 글자색이다 */}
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

    // 센터가 있는지 아직 모르면 막대, 센터가 없으면 0, 있으면 받은 값 (받기 전이면 막대)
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
        // Figma 카드 줄 상자(84.67px)보다 카드(101.33px)가 길게 그려져 있다. 카드 높이를 따르고 아래 제목 줄은 카드 아래 끝에서 잰다
        // 위 여백은 다음 수업 카드 아래 끝에서 잰다 (카드 줄 상자의 위 여백 13.99px 포함)
        <div aria-busy={cards.some(card => card.count === null && !card.isError) ? 'true' : undefined} className="mt-[19.99px] grid grid-cols-4 gap-x-[8px] px-[20px]">
            {cards.map(card => <SummaryCard key={card.key} card={card}/>)}
        </div>
    );
}
