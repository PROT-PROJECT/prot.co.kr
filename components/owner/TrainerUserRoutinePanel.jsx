'use client';

import {useId} from "react";
import {useInfiniteQuery} from "@tanstack/react-query";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import {RoutineCardList, RoutineListSkeleton} from "@/components/app/RoutineList";
import Skeleton from "@/components/app/Skeleton";
import OwnerPanelTitleRow from "@/components/owner/OwnerPanelTitleRow";
import SidePanel from "@/components/owner/SidePanel";
import {detailPanelBodyClassName, detailPanelClassName} from "@/components/owner/TrainerUserDetailPanel";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {getNextPageParam, getTotal} from "@/lib/util/utils";

export default function TrainerUserRoutinePanel({isOpen, onClose, centerTrainer, trainerUser}) {
    const titleId = useId();
    const isSelected = centerTrainer !== null && trainerUser !== null;
    const centerTrainerId = isSelected ? centerTrainer.id : null;
    const centerUserId = isSelected ? trainerUser.center_user_id : null;

    const routinesQuery = useInfiniteQuery({
        queryKey: ['owner', 'center-trainers', centerTrainerId, 'users', centerUserId, 'routines'],
        queryFn: ({pageParam}) => ownerCenterTrainersApi.userRoutines(centerTrainerId, centerUserId, {page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: isOpen && isSelected,
    });
    const isLoading = routinesQuery.isLoading || routinesQuery.isPlaceholderData;
    const routines = !isLoading && routinesQuery.data !== undefined ? routinesQuery.data : null;

    return (
        <SidePanel
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-transparent"
            labelledBy={titleId}
            panelClassName={detailPanelClassName}
            resetScrollOnOpen
        >
            <div className={detailPanelBodyClassName}>
                <OwnerPanelTitleRow titleId={titleId} title="작성된 루틴" onBack={onClose}/>

                <div className="mt-[41.514px] flex h-[28px] items-center gap-[9.099px]">
                    <p className={`min-w-0 truncate font-bold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>{isSelected ? trainerUser.center_user.name : ''}</p>
                    {isLoading && <Skeleton className="h-[14px] w-[48px] flex-none rounded-[4px]"/>}
                    {routines !== null && <p className={`flex-none font-normal whitespace-nowrap ${bodySmallClassName} ${secondaryTextClassName}`}>{`루틴 ${getTotal(routines)}개`}</p>}
                </div>

                <div className="mt-[22.751px]">
                    {isLoading && <RoutineListSkeleton/>}
                    {routines !== null && getTotal(routines) === 0 && <EmptyNotice className="pl-[11.374px]">작성된 루틴이 없어요</EmptyNotice>}
                    {routines !== null && getTotal(routines) > 0 && (
                        <>
                            <RoutineCardList data={routines}/>
                            <InfinitePagination hasNextPage={routinesQuery.hasNextPage} isFetchingNextPage={routinesQuery.isFetchingNextPage} fetchNextPage={routinesQuery.fetchNextPage}/>
                        </>
                    )}
                </div>
            </div>
        </SidePanel>
    );
}
