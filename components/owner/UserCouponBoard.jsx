'use client';

import {useId, useState} from "react";
import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import CountSkeleton from "@/components/owner/CountSkeleton";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import OwnerMetricCard from "@/components/owner/OwnerMetricCard";
import OwnerSearchForm from "@/components/owner/OwnerSearchForm";
import OwnerStatusTabs from "@/components/owner/OwnerStatusTabs";
import PeriodRangeFilter, {customPeriodKey, getInitialPeriodForm, getSelectedPeriod} from "@/components/owner/PeriodRangeFilter";
import UserCouponRevokeModal from "@/components/owner/UserCouponRevokeModal";
import useListPageClamp from "@/hooks/useListPageClamp";
import useQueryForm from "@/hooks/useQueryForm";
import ownerUserCouponsApi from "@/lib/api/owner/ownerUserCouponsApi";
import {FormatUserCouponStatus, UserCouponStatus} from "@/enums/types";
import {EMPTY_CELL_LABEL, NAME_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {formatDate, formatDateTime, formatListCountLabel, formatNumber, formatWon} from "@/lib/util/utils";
import {
    badgeTones,
    bodySmallClassName,
    borderColorClassName,
    captionClassName,
    cardClassName,
    labelSmallClassName,
    primaryTextClassName,
    secondaryTextClassName,
    surfaceClassName,
    tableDotBadgeClassName,
    tableDotBadgeDotClassName,
    tableHeaderLabelClassName,
    tertiaryTextClassName,
} from "@/components/owner/ownerClassNames";

const historyTabs = [
    {key: 'issued', label: '발급 내역', getCount: summary => summary.issued_count, emptyLabel: '발급된'},
    {key: 'used', label: '사용 내역', getCount: summary => summary.used_count, emptyLabel: '사용된'},
    {key: 'expired', label: '만료 내역', getCount: summary => summary.expired_count, emptyLabel: '만료된'},
];

const periodPresetKeys = ['this_month', 'last_month', 'last_7_days', 'last_30_days'];

const metricItems = [
    {key: 'issued', label: '발급 쿠폰', getValue: summary => `${formatNumber(summary.issued_count)}장`, note: '회원이 포인트로 교환한 쿠폰'},
    {key: 'used', label: '사용 쿠폰', getValue: summary => `${formatNumber(summary.used_count)}장`, note: '결제에 사용된 쿠폰'},
    {key: 'burden', label: '센터 부담 금액', getValue: summary => formatWon(summary.used_discount_amount), note: '사용 쿠폰 할인 금액 합계'},
    {key: 'expired', label: '만료 쿠폰', getValue: summary => `${formatNumber(summary.expired_count)}장`, note: '사용하지 않고 유효기간이 지난 쿠폰'},
];

const statusBadgeTones = {
    [UserCouponStatus.AVAILABLE]: badgeTones.success,
    [UserCouponStatus.USED]: badgeTones.inactive,
    [UserCouponStatus.EXPIRED]: badgeTones.inactive,
    [UserCouponStatus.REVOKED]: {
        className: 'bg-[var(--prot-color-supporting-fff8f7)] text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-primary)]',
        dotClassName: 'bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]',
    },
};

const skeletonRowCount = 10;

const columnsClassName = 'grid grid-cols-[minmax(0,110fr)_minmax(0,190fr)_minmax(0,100fr)_minmax(0,120fr)_minmax(0,110fr)_96px_minmax(0,190fr)_minmax(0,170fr)]';

const rowClassName = `min-h-[64px] items-center border-b-[0.667px] py-[10px] ${borderColorClassName} ${columnsClassName}`;

const headerLabelClassName = `pl-[14px] ${tableHeaderLabelClassName}`;

const cellClassName = 'min-w-0 pl-[14px]';

const cellTextClassName = `block truncate font-semibold ${bodySmallClassName}`;

const cellSubTextClassName = `block truncate font-normal ${captionClassName} ${tertiaryTextClassName}`;

const revokeButtonClassName = `flex h-[28px] cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-8,8px)] border px-[10px] font-semibold whitespace-nowrap ${labelSmallClassName} ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`;

const formatShortDateTime = dateTime => formatDateTime(dateTime, '.').slice(5);

export default function UserCouponBoard({className = ''}) {
    const titleId = useId();
    const {form, setForm, searchTerm, onWordChange, search} = useQueryForm({history_tab: historyTabs[0].key, page: 1, ...getInitialPeriodForm(periodPresetKeys)});
    const [revokeUserCoupon, setRevokeUserCoupon] = useState(null);
    const [isRevokeModalOpen, setIsRevokeModalOpen] = useState(false);

    const page = Math.max(form.page, 1);
    const today = formatDate(new Date());
    const selectedPeriod = getSelectedPeriod(form, today, periodPresetKeys);
    const selectedTab = historyTabs.find(tab => tab.key === form.history_tab) ?? historyTabs[0];
    const listParams = {tab: selectedTab.key, ...selectedPeriod.range, word: form.word, page};

    const summaryQuery = useQuery({
        queryKey: ['owner', 'user-coupons', 'summary', selectedPeriod.range],
        queryFn: () => ownerUserCouponsApi.summary(selectedPeriod.range).then(response => response.data.data),
    });
    const listQuery = useQuery({
        queryKey: ['owner', 'user-coupons', 'list', listParams],
        queryFn: () => ownerUserCouponsApi.index(listParams).then(response => response.data),
    });
    const isPageOutOfRange = useListPageClamp({listQuery, page, setForm});
    const isSummaryLoading = summaryQuery.isLoading || summaryQuery.isPlaceholderData;
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;
    const userCoupons = listQuery.data === undefined ? null : listQuery.data.data;
    const periodName = selectedPeriod.key === customPeriodKey ? '이 기간' : selectedPeriod.label;

    const tabs = historyTabs.map(tab => ({
        key: tab.key,
        label: isSummaryLoading ? <>{tab.label}<CountSkeleton/></> : (summaryQuery.data === undefined ? tab.label : `${tab.label} ${formatNumber(tab.getCount(summaryQuery.data))}`),
    }));

    const openRevokeModal = userCoupon => {
        setRevokeUserCoupon(userCoupon);
        setIsRevokeModalOpen(true);
    };

    return (
        <div className={className}>
            <PeriodRangeFilter
                presetKeys={periodPresetKeys}
                selectedPeriod={selectedPeriod}
                today={today}
                onChange={period => setForm({...period, page: 1})}
                className="justify-end"
            />

            <ul className="mt-[18px] grid grid-cols-4 gap-[14px]">
                {metricItems.map(item => (
                    <OwnerMetricCard
                        key={item.key}
                        isLoading={isSummaryLoading}
                        metric={{label: item.label, value: summaryQuery.data === undefined ? '' : item.getValue(summaryQuery.data), note: item.note}}
                    />
                ))}
            </ul>

            <section aria-labelledby={titleId} className={`mt-[24px] ${cardClassName}`}>
                <h2 id={titleId} className="sr-only">쿠폰 내역</h2>
                <div className={`flex min-h-[68px] flex-wrap items-center justify-between gap-x-[12px] gap-y-[10px] border-b-[0.667px] py-[12px] pr-[10.12px] pl-[19.48px] ${borderColorClassName}`}>
                    <OwnerStatusTabs
                        label="쿠폰 내역 구분"
                        tabs={tabs}
                        selectedKey={selectedTab.key}
                        onSelect={tabKey => setForm({history_tab: tabKey, page: 1})}
                        className="items-center gap-[7.97px] p-[4px]"
                        tabClassName="gap-[4px] px-[8px]"
                    />
                    <div className="ml-auto flex min-w-0 items-center">
                        <OwnerSearchForm label="회원 이름 검색" searchTerm={searchTerm} onWordChange={onWordChange} onSubmit={search} maxLength={NAME_SEARCH_WORD_MAX_LENGTH}/>
                    </div>
                </div>

                <div role="table" aria-labelledby={titleId} aria-busy={isListLoading}>
                    <div role="row" className={`h-[37.67px] items-center border-b-[0.667px] ${borderColorClassName} ${columnsClassName}`}>
                        <span role="columnheader" className={headerLabelClassName}>회원</span>
                        <span role="columnheader" className={headerLabelClassName}>쿠폰</span>
                        <span role="columnheader" className={headerLabelClassName}>할인 금액</span>
                        <span role="columnheader" className={headerLabelClassName}>발급일</span>
                        <span role="columnheader" className={headerLabelClassName}>유효기간</span>
                        <span role="columnheader" className={headerLabelClassName}>상태</span>
                        <span role="columnheader" className={headerLabelClassName}>사용한 결제</span>
                        <span role="columnheader" className={headerLabelClassName}>회수</span>
                    </div>

                    {isListLoading && Array.from({length: skeletonRowCount}, (_, index) => (
                        <div key={index} role="row" className={rowClassName}>
                            <span role="cell" className={cellClassName}><Skeleton className="h-[14px] w-[48px] rounded-[4px]"/></span>
                            <span role="cell" className={`flex flex-col gap-[6px] ${cellClassName}`}>
                                <Skeleton className="h-[14px] w-[120px] max-w-full rounded-[4px]"/>
                                <Skeleton className="h-[12px] w-[64px] rounded-[4px]"/>
                            </span>
                            <span role="cell" className={cellClassName}><Skeleton className="h-[14px] w-[64px] rounded-[4px]"/></span>
                            <span role="cell" className={cellClassName}><Skeleton className="h-[14px] w-[72px] rounded-[4px]"/></span>
                            <span role="cell" className={cellClassName}><Skeleton className="h-[14px] w-[72px] rounded-[4px]"/></span>
                            <span role="cell" className={cellClassName}><Skeleton className="h-[19.33px] w-[56px] rounded-[100px]"/></span>
                            <span role="cell" className={`flex flex-col gap-[6px] ${cellClassName}`}>
                                <Skeleton className="h-[14px] w-[96px] max-w-full rounded-[4px]"/>
                                <Skeleton className="h-[12px] w-[110px] max-w-full rounded-[4px]"/>
                            </span>
                            <span role="cell" className={cellClassName}><Skeleton className="h-[14px] w-[40px] rounded-[4px]"/></span>
                        </div>
                    ))}

                    {!isListLoading && userCoupons !== null && userCoupons.length === 0 && (
                        <EmptyNotice className="px-[19.48px] py-[20px]">{form.word === '' ? `${periodName} 동안 ${selectedTab.emptyLabel} 쿠폰이 없어요` : '조건에 맞는 쿠폰이 없어요'}</EmptyNotice>
                    )}

                    {!isListLoading && userCoupons !== null && userCoupons.map(userCoupon => (
                        <div key={userCoupon.id} role="row" className={rowClassName}>
                            <span role="cell" title={userCoupon.user_name} className={`${cellClassName} ${cellTextClassName} font-bold ${primaryTextClassName}`}>{userCoupon.user_name}</span>
                            <span role="cell" className={cellClassName}>
                                <span title={userCoupon.name} className={`${cellTextClassName} ${primaryTextClassName}`}>{userCoupon.name}</span>
                                <span title={userCoupon.target_label} className={cellSubTextClassName}>{userCoupon.target_label}</span>
                            </span>
                            <span role="cell" className={`${cellClassName} ${cellTextClassName} font-extrabold ${primaryTextClassName}`}>{formatWon(userCoupon.discount_amount)}</span>
                            <span role="cell" className={`${cellClassName} ${cellTextClassName} ${primaryTextClassName}`}>{formatDateTime(userCoupon.issued_at, '.')}</span>
                            <span role="cell" className={`${cellClassName} ${cellTextClassName} ${secondaryTextClassName}`}>{`${formatDate(userCoupon.valid_until, '.')}까지`}</span>
                            <span role="cell" className={cellClassName}>
                                <OwnerDotBadge label={FormatUserCouponStatus[userCoupon.status]} tone={statusBadgeTones[userCoupon.status]} className={tableDotBadgeClassName} dotClassName={tableDotBadgeDotClassName}/>
                            </span>
                            <PaymentCell userCoupon={userCoupon}/>
                            <RevokeCell userCoupon={userCoupon} onRevoke={openRevokeModal}/>
                        </div>
                    ))}
                </div>

                <OwnerListFooter
                    countLabel={isListLoading ? null : (listQuery.data === undefined ? '' : formatListCountLabel(listQuery.data.meta, '장'))}
                    page={page}
                    lastPage={listQuery.data === undefined ? 1 : listQuery.data.meta.last_page}
                    onChangePage={nextPage => setForm({page: nextPage})}
                    className="mt-[8.22px] pb-[21px]"
                    countClassName="mt-[5px] pl-[19.48px]"
                />
            </section>

            <UserCouponRevokeModal userCoupon={revokeUserCoupon} isOpen={isRevokeModalOpen} onClose={() => setIsRevokeModalOpen(false)}/>
        </div>
    );
}

function PaymentCell({userCoupon}) {
    if (userCoupon.payment === null) {
        return <span role="cell" className={`${cellClassName} ${cellTextClassName} ${secondaryTextClassName}`}>{EMPTY_CELL_LABEL}</span>;
    }

    return (
        <span role="cell" className={cellClassName}>
            <span title={userCoupon.payment.product_name} className={`${cellTextClassName} ${primaryTextClassName}`}>{userCoupon.payment.product_name}</span>
            <span className={cellSubTextClassName}>{`${formatWon(userCoupon.payment.amount)} / ${formatShortDateTime(userCoupon.used_at)} 사용`}</span>
        </span>
    );
}

function RevokeCell({userCoupon, onRevoke}) {
    if (userCoupon.status === UserCouponStatus.REVOKED) {
        return (
            <span role="cell" className={cellClassName}>
                <span title={userCoupon.revoke_reason} className={`${cellTextClassName} ${primaryTextClassName}`}>{userCoupon.revoke_reason}</span>
                <span className={cellSubTextClassName}>{`${formatShortDateTime(userCoupon.revoked_at)} ${userCoupon.revoked_owner_name} 회수`}</span>
            </span>
        );
    }

    if (userCoupon.status === UserCouponStatus.AVAILABLE) {
        return (
            <span role="cell" className={cellClassName}>
                <button type="button" aria-label={`${userCoupon.user_name} ${userCoupon.name} 회수`} aria-haspopup="dialog" onClick={() => onRevoke(userCoupon)} className={revokeButtonClassName}>회수</button>
            </span>
        );
    }

    return <span role="cell" className={`${cellClassName} ${cellTextClassName} ${secondaryTextClassName}`}>{EMPTY_CELL_LABEL}</span>;
}
