'use client';

import {useInfiniteQuery, useMutation, useQueryClient} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import blocksApi from "@/lib/api/blocksApi";
import {getNextPageParam, getTotal} from "@/lib/util/utils";

const countClassName = 'mt-[20.87px] font-medium text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const cardClassName = 'mt-[9px] rounded-[var(--prot-shared-cornerradius-24-852195739746094,24.852px)] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[18.62px] py-[6.62px] drop-shadow-[0px_1.381px_1.381px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

const rowClassName = 'flex items-center justify-between gap-[12px] border-b border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[18px] pb-[17px] last:border-b-0 last:pb-[18px] dark:border-[var(--prot-dark-border-default)]';

const unblockButtonClassName = 'flex-none font-bold whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]';

const unblockLabel = '차단 해제';

export default function UserBlockList() {
    const queryClient = useQueryClient();

    const {data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['blocks'],
        queryFn: ({pageParam}) => blocksApi.index({page: pageParam}).then(res => res.data),
        initialPageParam: 1,
        getNextPageParam,
    });

    const unblockMutation = useMutation({
        mutationFn: (blockId) => blocksApi.destroy(blockId),
        onSuccess: () => Promise.all([
            queryClient.invalidateQueries({queryKey: ['blocks']}),
            queryClient.invalidateQueries({queryKey: ['conversations']}),
        ]),
    });

    if (isLoading) return <UserBlockListSkeleton/>;

    if (isError) return null;

    return (
        <>
            <p className={countClassName}>트레이너 {getTotal(data)}명</p>
            <ul className={cardClassName}>
                {getTotal(data) === 0 ? (
                    <li className="py-[18px]"><EmptyNotice className="text-center">차단한 트레이너가 없어요</EmptyNotice></li>
                ) : (
                    <InfiniteList data={data} renderer={block => (
                        <li key={block.id} className={rowClassName}>
                            <span className="min-w-0 truncate font-semibold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{block.trainer.name} 트레이너</span>
                            <button type="button" onClick={() => unblockMutation.mutate(block.id)} disabled={unblockMutation.isPending} className={`relative cursor-pointer disabled:cursor-default touch-target ${unblockButtonClassName}`}>{unblockLabel}</button>
                        </li>
                    )}/>
                )}
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}

const skeletonRowIds = [1, 2];

function UserBlockListSkeleton() {
    return (
        <div aria-busy="true">
            <div className="mt-[20.87px] py-[3px]">
                <Skeleton className="h-[14px] w-[72px] rounded-[4px]"/>
            </div>
            <ul className={cardClassName}>
                {skeletonRowIds.map(rowId => (
                    <li key={rowId} className={rowClassName}>
                        <div className="py-[4px]">
                            <Skeleton className="h-[16px] w-[120px] rounded-[4px]"/>
                        </div>
                        <span className={unblockButtonClassName}>{unblockLabel}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
