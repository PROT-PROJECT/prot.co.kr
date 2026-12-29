'use client';

import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import trainerBlocksApi from "@/lib/api/trainer/trainerBlocksApi";
import {SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {showConfirm} from "@/lib/util/dialog";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const secondaryTextClassName = 'font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export default function TrainerBlockList() {
    const queryClient = useQueryClient();
    const {data: blocks, isLoading, refetch} = useQuery({
        queryKey: ['trainer', 'blocks'],
        queryFn: () => trainerBlocksApi.index().then(response => response.data.data),
        staleTime: 0,
    });
    const unblockMutation = useMutation({
        // 다른 기기에서 이미 해제했으면(404) 오류 화면 대신 목록만 다시 받는다
        mutationFn: (id) => trainerBlocksApi.destroy(id, {}, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG),
        onSettled: () => Promise.all([
            queryClient.invalidateQueries({queryKey: ['trainer', 'blocks']}),
            queryClient.invalidateQueries({queryKey: ['trainer', 'conversations']}),
        ]),
    });

    if (isLoading) return <Skeleton className="h-[120px] rounded-[18px]"/>;
    // 실패 문구는 axiosInstance 가 띄운다
    if (blocks === undefined) return <button type="button" onClick={() => refetch()} className={`cursor-pointer font-bold underline ${primaryTextClassName}`}>다시 시도</button>;
    if (blocks.length === 0) return <EmptyNotice>차단한 회원이 없어요</EmptyNotice>;

    const unblock = async (block) => {
        const isConfirmed = await showConfirm({
            title: '차단을 해제할까요?',
            description: `${block.name} 회원님과 다시 메시지를 주고받을 수 있어요.`,
            confirmLabel: '차단 해제',
            cancelLabel: '취소',
        });
        if (isConfirmed) unblockMutation.mutate(block.id);
    };

    return (
        <>
            <h2 className={`font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{`차단한 회원 ${blocks.length}명`}</h2>
            <p className={`mt-[4px] ${secondaryTextClassName}`}>차단을 해제하면 다시 메시지를 주고받을 수 있어요.</p>
            <ul className="mt-[12px]">
                {blocks.map(block => (
                    <li key={block.id} className="flex items-center gap-[12px] border-b border-[var(--prot-color-supporting-0f172a-alpha-7)] py-[14px] dark:border-[var(--prot-dark-border-default)]">
                        <div className="min-w-0 flex-1">
                            <p className={`truncate font-bold ${primaryTextClassName}`}>{block.name}</p>
                            <p className={secondaryTextClassName}>{`${new Date(block.created_at).toLocaleDateString('ko-KR')} 차단`}</p>
                        </div>
                        <button type="button" onClick={() => unblock(block)} disabled={unblockMutation.isPending} className={`relative h-[36px] flex-none cursor-pointer rounded-[100px] border border-[var(--prot-color-supporting-0f172a-alpha-13)] px-[14px] font-semibold touch-target text-[length:var(--prot-caption-fontsize)] dark:border-[var(--prot-dark-border-control)] ${primaryTextClassName}`}>차단 해제</button>
                    </li>
                ))}
            </ul>
        </>
    );
}
