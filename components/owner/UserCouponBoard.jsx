'use client';

import {useId, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import CountSkeleton from "@/components/owner/CountSkeleton";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import OwnerMetricCard from "@/components/owner/OwnerMetricCard";
import PeriodRangeFilter, {customPeriodKey, getInitialPeriodForm, getSelectedPeriod} from "@/components/owner/PeriodRangeFilter";
import UserCouponRevokeModal from "@/components/owner/UserCouponRevokeModal";
import useListPageClamp from "@/hooks/useListPageClamp";
import useQueryForm from "@/hooks/useQueryForm";
import ownerUserCouponsApi from "@/lib/api/owner/ownerUserCouponsApi";
import {FormatUserCouponStatus, UserCouponStatus} from "@/enums/types";
import {EMPTY_CELL_LABEL, NAME_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {showConfirm} from "@/lib/util/dialog";
import {formatDate, formatDateTime, formatListCountLabel, formatNumber, formatWon} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    brandBadgeClassName,
    captionClassName,
    cardClassName,
    defaultControlClassName,
    labelSmallClassName,
    modalSaveButtonClassName,
    primaryTextClassName,
    secondaryTextClassName,
    selectedControlClassName,
    settingsCardButtonClassName,
    settingsCardTitleClassName,
    surfaceClassName,
    tableHeaderLabelClassName,
    tableSelectedRowClassName,
} from "@/components/owner/ownerClassNames";

// 발급 및 사용 내역 (Figma 2017:36239): 왼쪽 쿠폰 목록, 오른쪽 고른 쿠폰 상세와 [쿠폰 사용 확인] (확인, 완료 창 2017:39458)
// 요약 카드, 기간 고르기, 회수는 시안에 없지만 있던 기능이라 남긴다 (예비 시안)
// 시안의 '사용 가능' 칩은 서버에 그 조회가 없어 두지 않았다
const historyTabs = [
    {key: 'issued', label: '전체', getCount: summary => summary.issued_count, emptyLabel: '발급된'},
    {key: 'used', label: '사용 완료', getCount: summary => summary.used_count, emptyLabel: '사용된'},
    {key: 'expired', label: '기간 만료', getCount: summary => summary.expired_count, emptyLabel: '만료된'},
];

const periodPresetKeys = ['all', 'this_month', 'last_month', 'last_7_days', 'last_30_days'];

// 기간을 보내지 않으면 서버가 이번 달로 조회해서, '전체' 는 서비스 전 날짜부터 보낸다
const allPeriodStartedAt = '2020-01-01';

const metricItems = [
    {key: 'issued', label: '발급 쿠폰', getValue: summary => `${formatNumber(summary.issued_count)}장`, note: '회원이 포인트로 교환한 쿠폰'},
    {key: 'used', label: '사용 쿠폰', getValue: summary => `${formatNumber(summary.used_count)}장`, note: '결제에 사용된 쿠폰'},
    {key: 'burden', label: '센터 부담 금액', getValue: summary => formatWon(summary.used_discount_amount), note: '사용 쿠폰 할인 금액 합계'},
    {key: 'expired', label: '만료 쿠폰', getValue: summary => `${formatNumber(summary.expired_count)}장`, note: '사용하지 않고 유효기간이 지난 쿠폰'},
];

const skeletonRowCount = 10;

const columnsClassName = 'grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_minmax(0,2fr)_88px]';

const rowClassName = `min-h-[44px] w-full items-center rounded-[10px] px-[8px] text-left ${columnsClassName}`;

const cellClassName = `min-w-0 truncate pr-[8px] ${bodySmallClassName}`;

const chipClassName = 'flex h-[32px] cursor-pointer items-center justify-center gap-[4px] rounded-full border px-[14px] font-semibold whitespace-nowrap';

const detailRowClassName = `flex items-start justify-between gap-[16px] py-[8px] ${bodySmallClassName}`;

const formatDay = dateTime => formatDateTime(dateTime, '.').slice(0, 10);

export default function UserCouponBoard({className = ''}) {
    const titleId = useId();
    const {form, setForm, searchTerm, onWordChange, search} = useQueryForm({history_tab: historyTabs[0].key, page: 1, ...getInitialPeriodForm(periodPresetKeys)});
    const [revokeUserCoupon, setRevokeUserCoupon] = useState(null);
    const [isRevokeModalOpen, setIsRevokeModalOpen] = useState(false);

    const page = Math.max(form.page, 1);
    const today = formatDate(new Date());
    const selectedPeriod = getSelectedPeriod(form, today, periodPresetKeys);
    const range = selectedPeriod.range ?? {started_at: allPeriodStartedAt, ended_at: today};
    const selectedTab = historyTabs.find(tab => tab.key === form.history_tab) ?? historyTabs[0];
    const listParams = {tab: selectedTab.key, ...range, word: form.word, page};
    const [selectedId, setSelectedId] = useState(null);
    const queryClient = useQueryClient();

    const summaryQuery = useQuery({
        queryKey: ['owner', 'user-coupons', 'summary', range],
        queryFn: () => ownerUserCouponsApi.summary(range).then(response => response.data.data),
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
    const selected = isListLoading || userCoupons === null ? null : (userCoupons.find(userCoupon => userCoupon.id === selectedId) ?? userCoupons[0] ?? null);

    const openRevokeModal = userCoupon => {
        setRevokeUserCoupon(userCoupon);
        setIsRevokeModalOpen(true);
    };

    const useCouponMutation = useMutation({
        mutationFn: userCoupon => ownerUserCouponsApi.use(userCoupon.id),
        // 거절 문구(이미 사용, 회수, 기간 지남)는 axiosInstance 가 띄운다
        onSettled: () => queryClient.invalidateQueries({queryKey: ['owner', 'user-coupons']}),
        onSuccess: async (response, userCoupon) => {
            const showsHistory = await showConfirm({
                title: '쿠폰을 사용했습니다',
                description: `${userCoupon.user_name} 회원의 ${formatNumber(userCoupon.discount_amount)}원 할인 쿠폰을 사용 처리했습니다.\n쿠폰 번호 ${userCoupon.code}`,
                confirmLabel: '사용 내역 보기',
            });
            if (showsHistory) {
                setSelectedId(userCoupon.id);
                setForm({history_tab: 'used', word: '', page: 1});
            }
        },
    });

    const confirmUse = async userCoupon => {
        const condition = userCoupon.min_payment_amount > 0 ? `결제 금액이 ${formatNumber(userCoupon.min_payment_amount)}원 이상인지 확인해 주세요.` : '회원 앱의 쿠폰 번호를 확인해 주세요.';
        const isConfirmed = await showConfirm({
            title: '쿠폰을 사용 처리할까요?',
            description: `${userCoupon.user_name} 회원의 결제에 ${formatNumber(userCoupon.discount_amount)}원 할인을 적용합니다.\n${condition}`,
            confirmLabel: '사용 처리',
            cancelLabel: '취소',
        });
        if (isConfirmed) useCouponMutation.mutate(userCoupon);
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

            <div className="mt-[24px] grid grid-cols-[minmax(0,679fr)_minmax(0,443fr)] items-start gap-[20px]">
                <section aria-labelledby={titleId} className={`px-[16px] py-[20px] ${cardClassName}`}>
                    <div className="flex items-center justify-between gap-[12px] px-[4px]">
                        <h2 id={titleId} className={settingsCardTitleClassName}>쿠폰 내역</h2>
                        {!isListLoading && listQuery.data !== undefined && <span className={brandBadgeClassName}>{`총 ${formatNumber(listQuery.data.meta.total)}건`}</span>}
                    </div>

                    <form role="search" onSubmit={search} className="mt-[16px] px-[4px]">
                        <label htmlFor={`${titleId}-word`} className={`block font-bold ${captionClassName} ${secondaryTextClassName}`}>회원 또는 쿠폰 검색</label>
                        <div className={`mt-[6px] flex h-[40px] items-center gap-[8px] rounded-[10px] border px-[12px] ${borderColorClassName} ${surfaceClassName}`}>
                            <input id={`${titleId}-word`} type="text" autoComplete="off" enterKeyHint="search" maxLength={NAME_SEARCH_WORD_MAX_LENGTH} placeholder="이름 또는 쿠폰 번호 입력" value={searchTerm} onChange={onWordChange} className={`min-w-0 flex-1 bg-transparent outline-none ${bodySmallClassName} ${primaryTextClassName}`}/>
                            <button type="submit" className={`flex-none cursor-pointer font-bold ${labelSmallClassName} ${secondaryTextClassName}`}>검색</button>
                        </div>
                    </form>

                    <div role="tablist" aria-label="쿠폰 내역 구분" className="mt-[14px] flex flex-wrap gap-[8px] px-[4px]">
                        {historyTabs.map(tab => (
                            <button
                                key={tab.key}
                                type="button"
                                role="tab"
                                aria-selected={tab.key === selectedTab.key}
                                onClick={() => setForm({history_tab: tab.key, page: 1})}
                                className={`${chipClassName} ${tab.key === selectedTab.key ? selectedControlClassName : defaultControlClassName}`}
                            >
                                {tab.label}
                                {isSummaryLoading ? <CountSkeleton/> : summaryQuery.data !== undefined && <span>{formatNumber(tab.getCount(summaryQuery.data))}</span>}
                            </button>
                        ))}
                    </div>

                    <div aria-busy={isListLoading} className="mt-[16px]">
                        <div className={`h-[36px] items-center rounded-[10px] bg-[var(--prot-color-surface-canvas)] px-[8px] dark:bg-[var(--prot-dark-background-secondary)] ${columnsClassName}`}>
                            {['회원', '교환 쿠폰', '발급일', '상태'].map(label => <span key={label} className={tableHeaderLabelClassName}>{label}</span>)}
                        </div>

                        {isListLoading && Array.from({length: skeletonRowCount}, (_, index) => (
                            <div key={index} className={`mt-[4px] ${rowClassName}`}>
                                <Skeleton className="h-[14px] w-[48px] rounded-[4px]"/>
                                <Skeleton className="h-[14px] w-[120px] max-w-full rounded-[4px]"/>
                                <Skeleton className="h-[14px] w-[72px] rounded-[4px]"/>
                                <Skeleton className="h-[14px] w-[48px] rounded-[4px]"/>
                            </div>
                        ))}

                        {!isListLoading && userCoupons !== null && userCoupons.length === 0 && (
                            <EmptyNotice className="px-[8px] py-[20px]">{form.word === '' ? `${periodName} 동안 ${selectedTab.emptyLabel} 쿠폰이 없어요` : '조건에 맞는 쿠폰이 없어요'}</EmptyNotice>
                        )}

                        {!isListLoading && userCoupons !== null && userCoupons.map(userCoupon => (
                            <button
                                key={userCoupon.id}
                                type="button"
                                aria-pressed={userCoupon.id === selected?.id}
                                onClick={() => setSelectedId(userCoupon.id)}
                                className={`mt-[4px] flex-none cursor-pointer ${rowClassName} ${userCoupon.id === selected?.id ? tableSelectedRowClassName : ''}`}
                            >
                                <span className={`${cellClassName} font-bold ${primaryTextClassName}`}>{userCoupon.user_name ?? EMPTY_CELL_LABEL}</span>
                                <span className={`${cellClassName} ${secondaryTextClassName}`}>{userCoupon.name}</span>
                                <span className={`${cellClassName} ${secondaryTextClassName}`}>{formatDay(userCoupon.issued_at)}</span>
                                <span><StatusLabel status={userCoupon.status}/></span>
                            </button>
                        ))}
                    </div>

                    <OwnerListFooter
                        countLabel={isListLoading ? null : (listQuery.data === undefined ? '' : formatListCountLabel(listQuery.data.meta, '장'))}
                        page={page}
                        lastPage={listQuery.data === undefined ? 1 : listQuery.data.meta.last_page}
                        onChangePage={nextPage => setForm({page: nextPage})}
                        className="mt-[12px]"
                        countClassName="mt-[5px] pl-[8px]"
                    />
                </section>

                <CouponDetail userCoupon={selected} isUsing={useCouponMutation.isPending} onUse={confirmUse} onRevoke={openRevokeModal}/>
            </div>

            <UserCouponRevokeModal userCoupon={revokeUserCoupon} isOpen={isRevokeModalOpen} onClose={() => setIsRevokeModalOpen(false)}/>
        </div>
    );
}

function StatusLabel({status}) {
    if (status === UserCouponStatus.AVAILABLE) return <span className={brandBadgeClassName}>{FormatUserCouponStatus[status]}</span>;

    return <span className={`font-semibold whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>{FormatUserCouponStatus[status]}</span>;
}

function CouponDetail({userCoupon, isUsing, onUse, onRevoke}) {
    const titleId = useId();

    return (
        <section aria-labelledby={titleId} className={`p-[20px] ${cardClassName}`}>
            <div className="flex items-center justify-between gap-[12px]">
                <h2 id={titleId} className={settingsCardTitleClassName}>쿠폰 상세</h2>
                {userCoupon !== null && <StatusLabel status={userCoupon.status}/>}
            </div>

            {userCoupon === null ? (
                <p className={`mt-[16px] ${bodySmallClassName} ${secondaryTextClassName}`}>고른 쿠폰이 없어요</p>
            ) : (
                <>
                    <div className="mt-[16px] rounded-[12px] bg-[var(--prot-color-surface-canvas)] p-[16px] dark:bg-[var(--prot-dark-background-secondary)]">
                        <p className={`${captionClassName} ${secondaryTextClassName}`}>{`${userCoupon.user_name ?? EMPTY_CELL_LABEL} 회원`}</p>
                        <p className={`mt-[6px] font-extrabold break-keep text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{userCoupon.name}</p>
                    </div>

                    <dl className="mt-[12px]">
                        {getDetailRows(userCoupon).map(([label, value]) => (
                            <div key={label} className={detailRowClassName}>
                                <dt className={`flex-none ${secondaryTextClassName}`}>{label}</dt>
                                <dd className={`min-w-0 text-right font-bold break-words ${primaryTextClassName}`}>{value}</dd>
                            </div>
                        ))}
                    </dl>

                    {/* 쿠폰 번호가 없는 응답(이전 서버)에는 사용 처리 기능도 없다 */}
                    {userCoupon.status === UserCouponStatus.AVAILABLE && (
                        <div className={`mt-[8px] border-t pt-[14px] ${borderColorClassName}`}>
                            {userCoupon.code !== undefined && (
                                <>
                                    <p className={`break-keep ${captionClassName} ${secondaryTextClassName}`}>회원 앱의 쿠폰 번호와 결제 금액을 확인한 뒤 사용 처리해 주세요.</p>
                                    <button type="button" disabled={isUsing} onClick={() => onUse(userCoupon)} className={`mt-[16px] w-full ${modalSaveButtonClassName}`}>쿠폰 사용 확인</button>
                                </>
                            )}
                            <button type="button" aria-haspopup="dialog" onClick={() => onRevoke(userCoupon)} className={`mt-[8px] w-full ${settingsCardButtonClassName}`}>회수</button>
                        </div>
                    )}
                </>
            )}
        </section>
    );
}

// 상세 줄 [이름, 값]. 사용, 회수한 쿠폰은 그 기록을 더한다
function getDetailRows(userCoupon) {
    const rows = [
        ['쿠폰 번호', userCoupon.code ?? EMPTY_CELL_LABEL],
        ['교환 포인트', `${formatNumber(userCoupon.required_point)}P`],
        ['할인 금액', formatWon(userCoupon.discount_amount)],
        ['발급일', formatDay(userCoupon.issued_at)],
        ['유효 기간', `${formatDate(userCoupon.valid_until, '.')}까지`],
        ['사용 조건', userCoupon.min_payment_amount > 0 ? `${userCoupon.target_label} ${formatNumber(userCoupon.min_payment_amount)}원 이상` : userCoupon.target_label],
    ];

    if (userCoupon.used_at !== null) rows.push(['사용 일시', formatDateTime(userCoupon.used_at, '.')]);
    if (userCoupon.payment !== null) rows.push(['사용한 결제', `${userCoupon.payment.product_name} / ${formatWon(userCoupon.payment.amount)}`]);
    if (userCoupon.status === UserCouponStatus.REVOKED) {
        rows.push(['회수 사유', userCoupon.revoke_reason]);
        rows.push(['회수', `${formatDateTime(userCoupon.revoked_at, '.')} ${userCoupon.revoked_owner_name}`]);
    }

    return rows;
}
