'use client';

import {useCallback, useId, useState} from "react";
import {useQuery} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import InfoTip from "@/components/app/InfoTip";
import Skeleton from "@/components/app/Skeleton";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import OwnerMetricCard from "@/components/owner/OwnerMetricCard";
import OwnerSearchForm from "@/components/owner/OwnerSearchForm";
import OwnerSortLabel from "@/components/owner/OwnerSortLabel";
import PointAdjustModal from "@/components/owner/PointAdjustModal";
import PointHistoryPanel from "@/components/owner/PointHistoryPanel";
import useListPageClamp from "@/hooks/useListPageClamp";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import useQueryForm from "@/hooks/useQueryForm";
import ownerPointsApi from "@/lib/api/owner/ownerPointsApi";
import {NAME_SEARCH_WORD_MAX_LENGTH} from "@/lib/util/constants";
import {addHyphen, formatListCountLabel, formatPoint} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    cardClassName,
    labelSmallClassName,
    primaryTextClassName,
    secondaryTextClassName,
    surfaceClassName,
    tableHeaderLabelClassName,
} from "@/components/owner/ownerClassNames";

const skeletonRowCount = 10;

const columnsClassName = 'grid grid-cols-[minmax(0,160fr)_minmax(0,150fr)_minmax(0,130fr)_minmax(0,120fr)_minmax(0,120fr)_minmax(0,120fr)_132px]';

const rowClassName = `h-[56.67px] items-center border-b-[0.667px] ${borderColorClassName} ${columnsClassName}`;

const headerLabelClassName = `pl-[14px] ${tableHeaderLabelClassName}`;

const cellTextClassName = `min-w-0 truncate pl-[14px] ${bodySmallClassName}`;

const rowButtonClassName = `flex h-[28px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-8,8px)] border px-[10px] font-semibold whitespace-nowrap ${labelSmallClassName} ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`;

export default function PointMemberBoard({className = ''}) {
    const titleId = useId();
    const {form, setForm, searchTerm, onWordChange, search} = useQueryForm({page: 1});
    const {data: center, isLoading: isCenterLoading} = useOwnerCenterQuery();
    const [historyUser, setHistoryUser] = useState(null);
    const [isHistoryPanelOpen, setIsHistoryPanelOpen] = useState(false);
    const [adjustUser, setAdjustUser] = useState(null);
    const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);

    const page = Math.max(form.page, 1);
    const listParams = {...form, page};

    const summaryQuery = useQuery({
        queryKey: ['owner', 'points', 'summary'],
        queryFn: () => ownerPointsApi.summary().then(response => response.data.data),
    });
    const listQuery = useQuery({
        queryKey: ['owner', 'points', 'list', listParams],
        queryFn: () => ownerPointsApi.index(listParams).then(response => response.data),
    });
    const isPageOutOfRange = useListPageClamp({listQuery, page, setForm});
    const isListLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;
    const centerUsers = listQuery.data === undefined ? null : listQuery.data.data;

    const openHistoryPanel = centerUser => {
        setHistoryUser(centerUser);
        setIsHistoryPanelOpen(true);
    };

    const openAdjustModal = centerUser => {
        setAdjustUser(centerUser);
        setIsAdjustModalOpen(true);
    };

    const closeHistoryPanel = useCallback(() => setIsHistoryPanelOpen(false), []);

    const applyAdjustedBalance = (centerUserId, pointBalance) => {
        if (historyUser !== null && historyUser.id === centerUserId) setHistoryUser({...historyUser, point_balance: pointBalance});
    };

    const metrics = [
        {
            key: 'balance',
            isLoading: summaryQuery.isLoading,
            metric: {label: '회원 보유 포인트', value: summaryQuery.data === undefined ? '' : formatPoint(summaryQuery.data.total_balance), note: '지금 사용할 수 있는 포인트 합계'},
        },
        {
            key: 'enabled',
            isLoading: isCenterLoading,
            metric: {label: '포인트 제공', value: center === undefined ? '' : (center.is_point_enabled === 1 ? '켜짐' : '꺼짐'), note: '설정 헬스장 정보에서 변경'},
        },
    ];

    return (
        <div className={className}>
            <ul className="grid grid-cols-4 gap-[14px]">
                {metrics.map(item => <OwnerMetricCard key={item.key} isLoading={item.isLoading} metric={item.metric}/>)}
            </ul>

            <section aria-labelledby={titleId} className={`mt-[24px] ${cardClassName}`}>
                <div className={`flex min-h-[68px] flex-wrap items-center justify-between gap-x-[12px] gap-y-[10px] border-b-[0.667px] py-[16px] pr-[10.12px] pl-[19.48px] ${borderColorClassName}`}>
                    <div className="flex min-w-0 items-center gap-[6px]">
                        <h2 id={titleId} className={`min-w-0 truncate font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>회원별 포인트</h2>
                        <InfoTip label="표시되는 회원" maxWidthClassName="max-w-[360px]">
                            회원앱 계정과 연동된 회원만 포인트가 적립돼서 연동된 회원만 표시돼요.
                        </InfoTip>
                    </div>
                    <div className="ml-auto flex min-w-0 items-center gap-[var(--prot-shared-itemspacing-6,6px)]">
                        <OwnerSearchForm label="회원 이름 검색" searchTerm={searchTerm} onWordChange={onWordChange} onSubmit={search} maxLength={NAME_SEARCH_WORD_MAX_LENGTH}/>
                        <OwnerSortLabel>보유 포인트 ↓</OwnerSortLabel>
                    </div>
                </div>

                <div role="table" aria-labelledby={titleId} aria-busy={isListLoading}>
                    <div role="row" className={`h-[37.67px] items-center border-b-[0.667px] ${borderColorClassName} ${columnsClassName}`}>
                        <span role="columnheader" className={headerLabelClassName}>회원</span>
                        <span role="columnheader" className={headerLabelClassName}>연락처</span>
                        <span role="columnheader" className={headerLabelClassName}>보유 포인트</span>
                        <span role="columnheader" className={headerLabelClassName}>적립</span>
                        <span role="columnheader" className={headerLabelClassName}>사용</span>
                        <span role="columnheader" className={headerLabelClassName}>소멸</span>
                        <span role="columnheader"><span className="sr-only">관리</span></span>
                    </div>

                    {isListLoading && Array.from({length: skeletonRowCount}, (_, index) => (
                        <div key={index} role="row" className={rowClassName}>
                            <span role="cell" className="pl-[14px]"><Skeleton className="h-[14px] w-[56px] rounded-[4px]"/></span>
                            <span role="cell" className="pl-[14px]"><Skeleton className="h-[14px] w-[96px] rounded-[4px]"/></span>
                            {Array.from({length: 4}, (_, cellIndex) => (
                                <span key={cellIndex} role="cell" className="pl-[14px]"><Skeleton className="h-[14px] w-[64px] rounded-[4px]"/></span>
                            ))}
                            <span role="cell" className="flex gap-[6px] pl-[14px]">
                                <Skeleton className="h-[28px] w-[44px] rounded-[8px]"/>
                                <Skeleton className="h-[28px] w-[44px] rounded-[8px]"/>
                            </span>
                        </div>
                    ))}

                    {!isListLoading && centerUsers !== null && centerUsers.length === 0 && (
                        <EmptyNotice className="px-[19.48px] py-[20px]">{form.word === '' ? '아직 회원앱과 연동된 회원이 없어요' : '조건에 맞는 회원이 없어요'}</EmptyNotice>
                    )}

                    {!isListLoading && centerUsers !== null && centerUsers.map(centerUser => (
                        <div key={centerUser.id} role="row" className={rowClassName}>
                            <span role="cell" className="flex min-w-0 pl-[14px]">
                                <button
                                    type="button"
                                    aria-haspopup="dialog"
                                    onClick={() => openHistoryPanel(centerUser)}
                                    className={`min-w-0 cursor-pointer truncate text-left font-bold hover:underline ${bodySmallClassName} ${primaryTextClassName}`}
                                >
                                    {centerUser.name}
                                </button>
                            </span>
                            <span role="cell" className={`${cellTextClassName} font-semibold ${secondaryTextClassName}`}>{addHyphen(centerUser.contact)}</span>
                            <span role="cell" className={`${cellTextClassName} font-extrabold ${primaryTextClassName}`}>{formatPoint(centerUser.point_balance)}</span>
                            <span role="cell" className={`${cellTextClassName} font-semibold ${primaryTextClassName}`}>{formatPoint(centerUser.earned_point)}</span>
                            <span role="cell" className={`${cellTextClassName} font-semibold ${primaryTextClassName}`}>{formatPoint(centerUser.used_point)}</span>
                            <span role="cell" className={`${cellTextClassName} font-semibold ${primaryTextClassName}`}>{formatPoint(centerUser.expired_point)}</span>
                            <span role="cell" className="flex gap-[6px] pl-[14px]">
                                <button type="button" aria-label={`${centerUser.name} 포인트 내역`} aria-haspopup="dialog" onClick={() => openHistoryPanel(centerUser)} className={rowButtonClassName}>내역</button>
                                <button type="button" aria-label={`${centerUser.name} 포인트 조정`} aria-haspopup="dialog" onClick={() => openAdjustModal(centerUser)} className={rowButtonClassName}>조정</button>
                            </span>
                        </div>
                    ))}
                </div>

                <OwnerListFooter
                    countLabel={isListLoading ? null : (listQuery.data === undefined ? '' : formatListCountLabel(listQuery.data.meta, '명'))}
                    page={page}
                    lastPage={listQuery.data === undefined ? 1 : listQuery.data.meta.last_page}
                    onChangePage={nextPage => setForm({page: nextPage})}
                    className="mt-[8.22px] pb-[21px]"
                    countClassName="mt-[5px] pl-[19.48px]"
                />
            </section>

            <PointHistoryPanel centerUser={historyUser} isOpen={isHistoryPanelOpen} onClose={closeHistoryPanel} onAdjust={openAdjustModal}/>
            <PointAdjustModal centerUser={adjustUser} isOpen={isAdjustModalOpen} onClose={() => setIsAdjustModalOpen(false)} onAdjusted={applyAdjustedBalance}/>
        </div>
    );
}
