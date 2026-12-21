'use client';

import {useMutation} from "@tanstack/react-query";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import UsageEndedLabel from "@/components/trainer/UsageEndedLabel";
import {bodySmallClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";
import useReloadTrainerCenterData from "@/hooks/useReloadTrainerCenterData";
import useTrainerCenterTrainersQuery from "@/hooks/useTrainerCenterTrainersQuery";
import trainerCentersApi from "@/lib/api/trainer/trainerCentersApi";
import {showConfirm} from "@/lib/util/dialog";

const rowClassName = 'flex h-[47.33px] items-center justify-between gap-[12px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[15px] pl-[15.66px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

const listClassName = 'mt-[10px] flex flex-col gap-[8px]';

const skeletonRowCount = 2;

export default function TrainerGymList() {
    const reloadTrainerCenterData = useReloadTrainerCenterData();
    const {data: centerTrainers, isLoading, isError} = useTrainerCenterTrainersQuery();

    const deleteMutation = useMutation({
        mutationFn: (centerTrainerId) => trainerCentersApi.destroyCenterTrainer(centerTrainerId),
        onSuccess: reloadTrainerCenterData,
    });

    const confirmDelete = async (centerTrainer) => {
        const isConfirmed = await showConfirm({
            title: '헬스장을 삭제할까요?',
            description: `${centerTrainer.center.name}에서 더 이상 근무하지 않는 것으로 바뀌어요. 다시 일하게 되면 [헬스장 추가하기] 버튼으로 추가해주세요.`,
            confirmLabel: '삭제하기',
            isDestructive: true,
        });

        if (isConfirmed) deleteMutation.mutate(centerTrainer.id);
    };

    if (isLoading) {
        return (
            <ul aria-busy="true" className={listClassName}>
                {Array.from({length: skeletonRowCount}, (_, index) => (
                    <li key={index} className={rowClassName}>
                        <Skeleton className="h-[14px] w-[110px] rounded-[4px]"/>
                        <Skeleton className="h-[14px] w-[52px] flex-none rounded-[4px]"/>
                    </li>
                ))}
            </ul>
        );
    }

    if (isError) return null;

    if (centerTrainers.length === 0) return <EmptyNotice className="mt-[10px] ml-[8px]">근무 중인 헬스장이 없어요</EmptyNotice>;

    return (
        <ul className={listClassName}>
            {centerTrainers.map(centerTrainer => (
                <li key={centerTrainer.id} className={rowClassName}>
                    <span className="flex min-w-0 flex-1 items-center gap-[8px]">
                        <span className={`min-w-0 truncate font-normal ${bodySmallClassName} ${primaryTextClassName}`}>{centerTrainer.center.name}</span>
                        {centerTrainer.center.is_usable === 0 && <UsageEndedLabel/>}
                    </span>
                    <button
                        type="button"
                        onClick={() => confirmDelete(centerTrainer)}
                        disabled={deleteMutation.isPending}
                        aria-label={`${centerTrainer.center.name} 삭제하기`}
                        className={`relative flex-none cursor-pointer font-extrabold whitespace-nowrap disabled:cursor-default disabled:opacity-40 touch-target ${bodySmallClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]`}
                    >
                        삭제하기
                    </button>
                </li>
            ))}
        </ul>
    );
}
