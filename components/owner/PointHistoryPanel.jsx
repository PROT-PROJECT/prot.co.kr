'use client';

import {useId} from "react";
import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import OwnerPanelHeader from "@/components/owner/OwnerPanelHeader";
import SidePanel from "@/components/owner/SidePanel";
import {detailPanelClassName} from "@/components/owner/TrainerUserDetailPanel";
import ownerPointsApi from "@/lib/api/owner/ownerPointsApi";
import {formatDate, formatDateTime, formatPoint, formatSignedPoint, getNextPageParam, getTotal} from "@/lib/util/utils";
import {
    bodySmallClassName,
    borderColorClassName,
    brandTextClassName,
    captionClassName,
    dialogTitleClassName,
    primaryTextClassName,
    secondaryTextClassName,
    settingsCardButtonClassName,
    tertiaryTextClassName,
} from "@/components/owner/ownerClassNames";

const skeletonRowCount = 6;

const rowClassName = `flex items-start gap-[12px] border-b-[0.667px] py-[12px] last:border-b-0 ${borderColorClassName}`;

export default function PointHistoryPanel({centerUser, isOpen, onClose, onAdjust}) {
    const titleId = useId();
    const historiesQuery = useInfiniteQuery({
        queryKey: ['owner', 'points', 'histories', centerUser === null ? null : centerUser.id],
        queryFn: ({pageParam}) => ownerPointsApi.histories(centerUser.id, {page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: isOpen && centerUser !== null,
    });
    const isHistoriesLoading = historiesQuery.isLoading || historiesQuery.isPlaceholderData;
    const histories = historiesQuery.data;

    return (
        <SidePanel
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={detailPanelClassName}
            resetScrollOnOpen
        >
            <OwnerPanelHeader onClose={onClose} className="pl-[22.75px]">
                <div className="mt-[16px] min-w-0 flex-1">
                    <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>{centerUser === null ? '' : `${centerUser.name} 포인트 내역`}</h2>
                    <p className={`truncate font-semibold ${bodySmallClassName} ${secondaryTextClassName}`}>{centerUser === null ? '' : `보유 ${formatPoint(centerUser.point_balance)}`}</p>
                </div>
            </OwnerPanelHeader>

            <div className="px-[22.75px] pt-[16px] pb-[24px]">
                <div className="flex justify-end">
                    <button type="button" aria-haspopup="dialog" onClick={() => onAdjust(centerUser)} disabled={centerUser === null} className={settingsCardButtonClassName}>포인트 조정</button>
                </div>

                <ul aria-busy={isHistoriesLoading} className="mt-[8px]">
                    {isHistoriesLoading && Array.from({length: skeletonRowCount}, (_, index) => (
                        <li key={index} className={rowClassName}>
                            <div className="flex min-w-0 flex-1 flex-col gap-[6px] py-[2px]">
                                <Skeleton className="h-[14px] w-[140px] rounded-[4px]"/>
                                <Skeleton className="h-[12px] w-[110px] rounded-[4px]"/>
                            </div>
                            <Skeleton className="mt-[2px] h-[14px] w-[56px] flex-none rounded-[4px]"/>
                        </li>
                    ))}
                    {!isHistoriesLoading && histories !== undefined && getTotal(histories) === 0 && (
                        <li><EmptyNotice className="py-[12px]">아직 포인트 내역이 없어요</EmptyNotice></li>
                    )}
                    {!isHistoriesLoading && histories !== undefined && <InfiniteList data={histories} renderer={history => <PointHistoryRow key={history.id} history={history}/>}/>}
                    {!isHistoriesLoading && histories !== undefined && (
                        <li><InfinitePagination hasNextPage={historiesQuery.hasNextPage} isFetchingNextPage={historiesQuery.isFetchingNextPage} fetchNextPage={historiesQuery.fetchNextPage}/></li>
                    )}
                </ul>
            </div>
        </SidePanel>
    );
}

function PointHistoryRow({history}) {
    const metaLabel = history.owner_name === null ? formatDateTime(history.created_at, '.') : `${formatDateTime(history.created_at, '.')} ${history.owner_name} 처리`;

    return (
        <li className={rowClassName}>
            <div className="min-w-0 flex-1">
                <p className={`font-semibold wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{history.reason_label}</p>
                <p className={`mt-[2px] font-normal ${captionClassName} ${tertiaryTextClassName}`}>{metaLabel}</p>
                {history.expires_on !== null && (
                    <p className={`font-normal ${captionClassName} ${tertiaryTextClassName}`}>{`소멸일 ${formatDate(history.expires_on, '.')}`}</p>
                )}
            </div>
            <p className={`flex-none font-extrabold whitespace-nowrap ${bodySmallClassName} ${history.point > 0 ? brandTextClassName : primaryTextClassName}`}>{formatSignedPoint(history.point)}</p>
        </li>
    );
}
