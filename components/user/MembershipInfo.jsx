'use client';

import {useEffect} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import UserEmptyState from "@/components/user/UserEmptyState";
import useCurrentMembershipQuery from "@/hooks/useCurrentMembershipQuery";
import SignFirstLink from "@/components/contract/SignFirstLink";
import ptTicketsApi from "@/lib/api/ptTicketsApi";
import {showConfirm} from "@/lib/util/dialog";
import {countDaysBetween, formatDate} from "@/lib/util/utils";
import {hasNoEnd} from "@/lib/util/ptPeriod";

// 회원권정보_회원(1:5260) 의 잔여 PT 카드와 이용 중인 회원권 카드 (04 화면별 API)
// 잔여 PT: GET /api/pt-tickets/current. 기간 안이고 남은 횟수가 있는 이용권 가운데 먼저 끝나는 하나다 (정해야할것 04-C)
//   이름 name, 큰 숫자 remaining_count, 뒤 글자 / {lesson_count}회, 진행 막대 remaining_count / lesson_count, 기간 started_on ~ expired_on
// 이용 중인 회원권: GET /api/memberships/current. 시작한 회원권 가운데 종료일이 가장 늦은 하나라 모두 끝났으면 끝난 회원권이 온다 (is_active 0)
//   설명 center.name 과 months, 이름 name, 뱃지 is_active 로 이용중 또는 만료, 진행 막대 지난 일수 / 전체 일수, 기간 started_on ~ ended_on, remaining_days 일 남음
// 회원권, PT 이용권이 없으면 응답이 null 이다. 둘 다 없으면 빈 화면(1837:44324), 하나만 없으면 카드 자리에 안내 한 줄을 둔다
// 두 API 모두 지금 센터가 없으면 같은 문구('선택한 헬스장이 없습니다.')로 실패해서, 알림이 두 번 뜨지 않게 회원권 쪽은 알림을 띄우지 않는다

// 회원권 상태 뱃지 색. 이용중은 Figma 대로 브랜드 빨강이고, 만료는 Figma 에 없어 같은 모양에 회색으로 그린다 (사용자 지시 11-25, 정해야할것 확정된 것 연동-26 일부)
const activeBadgeColorClassName = 'bg-[var(--prot-color-brand-primary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-background-main)]';
const expiredBadgeColorClassName = 'bg-[var(--prot-light-text-tertiary)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-border-default)] dark:text-[color:var(--prot-dark-text-secondary)]';

const sectionTitleClassName = 'ml-[4px] font-extrabold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

// PROT / Card (Kind=Content 55). 다크 시안은 글자가 흐린 회색이고 진행 막대가 바탕과 같은 색이라 보이지 않는다
const ptTextClassName = 'text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]';

// PROT / Card (Kind=Membership 54). 다크 시안은 카드 위쪽 안에 흰 5% 1px 선(inset 그림자)이 있고 그림자가 더 진하다
const membershipCardClassName = 'mt-[9.33px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[12.67px] pr-[15.67px] pb-[12.99px] pl-[15.66px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

// 남은 일수는 Figma 에서 진행 막대 오른쪽 끝보다 11.73px 더 나가 카드 테두리 3.94px 안쪽에서 끝나 카드 끝에 붙어보여서, 진행 막대와 뱃지처럼 카드 안쪽 여백 끝에 맞춘다 (사용자 지시 12-01)
const membershipPeriodRowClassName = 'mt-[4px] flex items-start justify-between gap-[8px]';

// 기간 글자 (2026.02.13 ~ 2026.06.13)
const formatPeriod = (startDate, endDate) => `${formatDate(startDate, '.')} ~ ${formatDate(endDate, '.')}`;

// 회원권 기간 가운데 지난 비율(%). 남은 일수(remaining_days)는 끝났으면 음수라 100% 에서 멈춘다. 시작일과 종료일이 같으면 전체 일수가 0 이라 100% 로 둔다
const getElapsedPercent = (membership) => {
    const totalDays = countDaysBetween(membership.started_on, membership.ended_on);
    if (totalDays === 0) return 100;

    return Math.min(100, (totalDays - membership.remaining_days) / totalDays * 100);
};

const usePtTicketQuery = () => useQuery({
    queryKey: ['pt-tickets', 'current'],
    queryFn: () => ptTicketsApi.current().then(res => res.data.data),
});

export default function MembershipInfo() {
    const {data: ptTicket} = usePtTicketQuery();
    const {data: membership} = useCurrentMembershipQuery({skipAlert: true});
    const router = useRouter();
    const expiredCenterName = membership && membership.is_active === 0 ? membership.center.name : null;

    // 가장 늦게 끝나는 회원권이 끝났으면 화면을 열 때 알려 준다 (1836:28555 회원권 정보 / 만료)
    useEffect(() => {
        if (expiredCenterName === null) return;
        showConfirm({
            title: '회원권 이용 기간이 끝났어요',
            description: `${expiredCenterName} 회원권이 만료됐어요.\n연장을 원하시면 센터에 문의해 주세요.`,
            cancelLabel: '닫기', confirmLabel: '센터에 문의',
        }).then(isAsking => {
            if (isAsking) router.push('/mypage/inquiry');
        });
    }, [expiredCenterName, router]);

    if (ptTicket === null && membership === null) {
        return <UserEmptyState className="mt-[150px]" title="이용 중인 회원권이 없어요" description={'이미 등록한 회원권이 보이지 않는다면\n센터에 문의해 주세요.'} actionLabel="센터에 문의" href="/mypage/inquiry"/>;
    }

    return (
        <main className="px-[20px]">
            <section className="mt-[16.67px]">
                <h2 className={sectionTitleClassName}>잔여 PT</h2>
                <PtTicketCard/>
                {ptTicket?.unsigned_contract_id && <SignFirstLink contractId={ptTicket.unsigned_contract_id} className="mt-[8px]"/>}
            </section>

            <section className="mt-[30.66px]">
                <h2 className={sectionTitleClassName}>이용 중인 회원권</h2>
                <MembershipCard/>
                {membership?.is_active === 1 && membership.unsigned_contract_id && <SignFirstLink contractId={membership.unsigned_contract_id} className="mt-[8px]"/>}
                <div className="mt-[12px] flex gap-[8px]">
                    {/* 해지·환불 신청은 회원용 API 가 없어 자리만 둔다 */}
                    <button type="button" disabled className="flex h-[44px] flex-1 items-center justify-center rounded-full border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-bold text-[length:var(--prot-bodysmall-fontsize)] text-[color:var(--prot-color-text-primary)] opacity-40 dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]">해지·환불</button>
                    <Link href="/mypage/pause" className="flex h-[44px] flex-1 items-center justify-center rounded-full border border-[var(--prot-color-brand-primary)] font-bold text-[length:var(--prot-bodysmall-fontsize)] text-[color:var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]">휴회 신청</Link>
                </div>
            </section>
        </main>
    );
}

function PtTicketCard() {
    const {data: ptTicket, isLoading, isError} = usePtTicketQuery();

    if (isLoading) return <PtTicketCardSkeleton/>;

    // 실패 문구는 axiosInstance 가 알림으로 띄운다
    if (isError) return null;

    if (ptTicket === null) {
        return <EmptyNotice className="mt-[8.67px] ml-[4px]">남은 PT 이용권이 없어요</EmptyNotice>;
    }

    return (
        // 오른쪽 위 장식 원은 글자 뒤에 깔리도록 카드 안에서 -z 로 둔다
        <div className="relative isolate mt-[8.67px] overflow-clip rounded-[18px] bg-[var(--prot-color-brand-primary)] px-[20px] pt-[15px] pb-[16.34px] dark:bg-[var(--prot-dark-background-secondary)]">
            <div className="absolute -top-[30px] -right-[30px] -z-10 size-[140px] rounded-[140px] bg-[var(--prot-color-surface-default-alpha-10)] dark:bg-[var(--prot-dark-surface-elevated)]"/>
            {/* 이용권 이름은 PT 상품 이름이라 길면 줄을 바꾼다 */}
            <p className={`font-bold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] dark:opacity-85 ${ptTextClassName}`}>{ptTicket.name}</p>
            {/* Figma 의 남은 횟수 상자(폭 60px)는 두 자리 수 뒤가 크게 비어 숫자 폭에 뒤 글자를 붙인다 (사용자 지시 12-22) */}
            <div className="mt-[0.66px] flex items-start">
                <span className={`flex-none font-extrabold whitespace-nowrap text-[length:var(--prot-display-fontsize)] leading-[var(--prot-display-lineheight)] ${ptTextClassName}`}>{ptTicket.remaining_count}</span>
                <span className={`mt-[16.34px] ml-[4px] flex-none font-extrabold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] dark:opacity-70 ${ptTextClassName}`}>{`/ ${ptTicket.lesson_count}회`}</span>
            </div>
            <div className="mt-[13.67px] h-[6px] overflow-clip rounded-[6px] bg-[var(--prot-color-surface-default-alpha-18)] dark:bg-[var(--prot-dark-surface-elevated)]">
                <div className="h-full rounded-[6px] bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-surface-elevated)]" style={{width: `${ptTicket.remaining_count / ptTicket.lesson_count * 100}%`}}/>
            </div>
            <p className={`mt-[7px] font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] dark:opacity-90 ${ptTextClassName}`}>{hasNoEnd(ptTicket.expired_on) ? '기간 없음' : formatPeriod(ptTicket.started_on, ptTicket.expired_on)}{ptTicket.bookable_count !== undefined && !ptTicket.unsigned_contract_id && ` · 예약 가능 ${ptTicket.bookable_count}회`}</p>
        </div>
    );
}

function MembershipCard() {
    // 같은 화면의 PT 이용권 쿼리도 지금 센터가 없으면 같은 문구로 거절해서, 알림이 두 번 뜨지 않게 이쪽은 알림을 끈다
    const {data: membership, isLoading, isError} = useCurrentMembershipQuery({skipAlert: true});

    if (isLoading) return <MembershipCardSkeleton/>;

    // 잔여 PT 와 같은 실패라 실패 문구는 잔여 PT 쪽 알림으로 뜬다
    if (isError) return null;

    if (membership === null) {
        return <EmptyNotice className="mt-[9.33px] ml-[4px]">이용 중인 회원권이 없어요</EmptyNotice>;
    }

    return (
        <div className={membershipCardClassName}>
            {/* 센터명, 회원권 이름은 API 값이라 길면 줄바꿈한다. Figma 에 간격이 없어 긴 글자가 뱃지에 붙지 않게 8px 를 둔다 */}
            <div className="flex items-start gap-[8px]">
                <div className="min-w-0 flex-1">
                    {/* Figma 의 · 구분은 쉼표로 쓴다 (정해야할것 연동-6 과 같다) */}
                    <p className="font-bold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{`${membership.center.name}, ${membership.months}개월`}</p>
                    <p className="-mt-[1.33px] font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{membership.name}</p>
                </div>
                {/* 상태 문구가 바뀌어서 뱃지 폭을 고정하지 않는다. Figma 뱃지는 글자가 양옆 5.615px 안쪽에 있다 */}
                <span className={`mt-[3px] flex-none rounded-[var(--prot-shared-cornerradius-8,8px)] px-[5.615px] py-[1.335px] text-center font-extrabold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${membership.is_active === 1 ? activeBadgeColorClassName : expiredBadgeColorClassName}`}>{membership.is_active !== 1 ? '만료' : membership.unsigned_contract_id ? '서명 필요' : '이용중'}</span>
            </div>
            <div className="mt-[8px] h-[6px] overflow-clip rounded-[var(--prot-shared-cornerradius-6,6px)] bg-[var(--prot-color-supporting-eef1f7)] dark:bg-[var(--prot-dark-surface-elevated)]">
                <div className="h-full rounded-[var(--prot-shared-cornerradius-6,6px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]" style={{width: `${getElapsedPercent(membership)}%`}}/>
            </div>
            <div className={membershipPeriodRowClassName}>
                <span className="min-w-0 font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{formatPeriod(membership.started_on, membership.ended_on)}</span>
                {/* 끝난 회원권은 남은 일수가 음수라 그리지 않는다 (뱃지가 만료다) */}
                {membership.is_active === 1 && (
                    <span className="flex-none font-bold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{`${membership.remaining_days}일 남음`}</span>
                )}
            </div>
        </div>
    );
}

// 잔여 PT 를 받기 전 자리. 카드 글자가 모두 데이터라 카드와 같은 크기, 모서리의 상자로 그린다 (이름 한 줄 기준)
function PtTicketCardSkeleton() {
    return (
        <div aria-busy="true" className="mt-[8.67px]">
            <Skeleton className="h-[134.67px] rounded-[18px]"/>
        </div>
    );
}

// 회원권을 받기 전 자리. 카드 틀은 그대로 두고 설명(12px, 줄 18px), 이름(18px, 줄 26px), 뱃지, 진행 막대, 기간과 남은 일수(14px, 줄 20px)를 같은 크기의 상자로 그린다
function MembershipCardSkeleton() {
    return (
        <div aria-busy="true" className={membershipCardClassName}>
            <div className="flex items-start gap-[8px]">
                {/* 막대끼리 위아래 여백이 겹치지 않게(margin collapsing) flex 로 쌓는다 */}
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
