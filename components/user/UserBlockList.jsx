'use client';

import {useInfiniteQuery, useMutation, useQueryClient} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import UserEmptyState from "@/components/user/UserEmptyState";
import Skeleton from "@/components/app/Skeleton";
import blocksApi from "@/lib/api/blocksApi";
import {getNextPageParam, getTotal} from "@/lib/util/utils";
import {askUnblockRetry, showConfirm} from "@/lib/util/dialog";

// 회원앱 채팅 설정의 차단한 트레이너 목록 (GET /api/blocks). "트레이너 2명" 은 meta.total 이고 더보기가 없어 무한스크롤로 받는다
// 차단 해제는 DELETE /api/blocks/{id} 이고, 성공하면 차단 목록과 대화(대화 머리줄의 차단 상태)를 다시 받는다
// 다시 받을 때까지 차단 해제를 누를 수 없게 무효화를 기다린다

const countClassName = 'mt-[20.87px] font-medium text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// PROT / Card (Kind=Schedule 57). Figma 카드 높이 376px 는 고정 크기라 쓰지 않고, 차단한 트레이너 수만큼 높이가 바뀐다
// Figma 에 아래 여백이 없어 위 여백(행 시작 y 8 에서 테두리를 뺀 6.62px)과 같게 둔다
const cardClassName = 'mt-[9px] rounded-[var(--prot-shared-cornerradius-24-852195739746094,24.852px)] border-[1.381px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[18.62px] py-[6.62px] drop-shadow-[0px_1.381px_1.381px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

// Figma 행은 60px 이고 구분선이 행 안쪽에 그려진다. 구분선 1px 만큼 아래 여백을 줄인다
// Figma 간격(167px)은 양 끝 정렬 값이라 쓰지 않고 이름이 버튼에 붙지 않게 12px 를 둔다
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
        mutationFn: (blockId) => blocksApi.destroy(blockId, {}, {skipErrorPage: true}),
        networkMode: 'always',
        onError: (error, blockId) => {
            // 이미 해제된 항목(404 등)은 목록을 다시 받아 지운다
            if (error.response && error.response.status < 500) return Promise.all([queryClient.invalidateQueries({queryKey: ['blocks']}), queryClient.invalidateQueries({queryKey: ['conversations']})]);
            askUnblockRetry().then(isRetry => isRetry && unblockMutation.mutate(blockId));
        },
        onSuccess: () => Promise.all([
            queryClient.invalidateQueries({queryKey: ['blocks']}),
            queryClient.invalidateQueries({queryKey: ['conversations']}),
        ]),
    });

    const unblock = async (block) => {
        const isConfirmed = await showConfirm({
            title: '차단을 해제할까요?',
            description: `${block.trainer.name} 트레이너와 다시\n메시지를 주고받을 수 있어요.`,
            confirmLabel: '차단 해제',
            cancelLabel: '취소',
        });
        if (isConfirmed) unblockMutation.mutate(block.id);
    };

    if (isLoading) return <UserBlockListSkeleton/>;

    // 실패 문구는 axiosInstance 가 알림으로 띄운다
    if (isError) return null;

    if (getTotal(data) === 0) {
        return <UserEmptyState className="mt-[150px]" title="차단한 트레이너가 없어요" description={'대화에서 차단한 트레이너를\n여기에서 확인하고 해제할 수 있어요.'} actionLabel="메시지 보기" href="/messages"/>;
    }

    return (
        <>
            <p className={countClassName}>트레이너 {getTotal(data)}명</p>
            <ul className={cardClassName}>
                <InfiniteList data={data} renderer={block => (
                    <li key={block.id} className={rowClassName}>
                        {/* 트레이너 이름은 API 값이라 길면 한 줄로 자른다 */}
                        <span className="min-w-0 truncate font-semibold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{block.trainer.name} 트레이너</span>
                        <button type="button" onClick={() => unblock(block)} disabled={unblockMutation.isPending} className={`relative cursor-pointer disabled:cursor-default touch-target ${unblockButtonClassName}`}>{unblockLabel}</button>
                    </li>
                )}/>
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}

// 로딩 중 자리. 명 수 줄과 Figma 처럼 카드 안 두 행을 그린다. 차단 해제 문구는 데이터와 상관없어 글자 그대로 그린다
// 글자 줄은 글자 크기만큼의 상자에 줄 높이와의 차이를 위아래 여백으로 준다 (명 수 14/20, 이름 16/24)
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
