'use client';

import {useId, useState} from "react";
import {useInfiniteQuery} from "@tanstack/react-query";
import InfinitePagination from "@/components/InfinitePagination";
import ConfirmModal from "@/components/app/ConfirmModal";
import {detailBox} from "@/components/app/DialogHost";
import EmptyNotice from "@/components/app/EmptyNotice";
import {RoutineCardList, RoutineListSkeleton} from "@/components/app/RoutineList";
import Skeleton from "@/components/app/Skeleton";
import OwnerPanelTitleRow from "@/components/owner/OwnerPanelTitleRow";
import SidePanel from "@/components/owner/SidePanel";
import {detailPanelBodyClassName, detailPanelClassName} from "@/components/owner/TrainerUserDetailPanel";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {getNextPageParam, getTotal} from "@/lib/util/utils";

/*
 * 대표 웹 작성된 루틴 패널. Figma 대표 웹 페이지에 루틴 화면이 없어(회원별 정보 및 일지 확인 1:13556 에 작성된 루틴 확인 버튼만 있다) 회원앱 루틴확인과 같은 루틴 카드 목록을 보기만 하게 띄운다 (사용자 결정 12-11, 정해야할것 대표-16)
 * 여는 곳: 트레이너 관리 회원별 정보 패널의 작성된 루틴 확인. 같은 폭, 같은 자리라 회원별 정보 패널을 덮고, 딤은 아래 패널이 깔아서 투명으로 둔다 (수업일지 패널과 같다)
 * 틀은 회원별 정보 패널과 같다 (폭 443.59px, 바탕, 제목 줄). 전환은 대표 웹의 다른 오른쪽 패널과 같다 (SidePanel, MOVE_IN LEFT 0.3초 EASE_OUT)
 * 값: GET /api/owner/center-trainers/{centerTrainer}/users/{centerUser}/routines (이 트레이너가 쓴 저장한 루틴, 최근 작성순. 임시저장은 회원에게 보이지 않아 빠진다)
 *   카드는 회원앱 루틴확인, 트레이너앱 회원 루틴과 같은 카드(이름, 부위, 운동 수, 목표 시간, 운동 칩)이고 눌러도 동작이 없다. 세트 값은 보여주지 않는다 (실제 수행 기록은 PT 내역의 수업일지에 있다)
 *   이름 줄은 회원 이름과 받은 뒤 '루틴 3개' 다. 목록 아래 끝까지 내리면 다음 페이지를 받는다. 루틴이 없으면 '작성된 루틴이 없어요' 를 둔다
 *   받는 동안과 다른 회원을 골라 새로 받는 동안 카드 자리에 스켈레톤을 두고, 받지 못하면 그 자리를 비운다
 */

// isOpen: 열림, onClose: 닫기(뒤로)
// centerTrainer: 고른 트레이너 행 (CenterTrainer), trainerUser: 고른 회원 카드 (TrainerUser. 처음 열기 전이면 null)
// Figma 에 시안이 없어 기존 대표 웹 부품과 앱 루틴 카드로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
export default function TrainerUserRoutinePanel({isOpen, onClose, centerTrainer, trainerUser}) {
    const titleId = useId();
    const [selectedRoutine, setSelectedRoutine] = useState(null);
    const [isRoutineOpen, setIsRoutineOpen] = useState(false);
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
    // 다른 회원을 고르면 새 값을 받을 때까지 이전 회원 값(keepPreviousData) 대신 자리를 그린다
    const isLoading = routinesQuery.isLoading || routinesQuery.isPlaceholderData;
    const routines = !isLoading && routinesQuery.data !== undefined ? routinesQuery.data : null;

    return (
        <>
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

                    {/* 이름 줄은 회원별 정보 패널과 같은 자리다. 회원 이름은 API 값이라 한 줄로 두고 길면 말줄임한다 */}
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
                                <RoutineCardList data={routines} onSelect={routine => {
                                    setSelectedRoutine(routine);
                                    setIsRoutineOpen(true);
                                }}/>
                                {/* 목록 아래 끝까지 내리면 다음 페이지를 받는다 */}
                                <InfinitePagination hasNextPage={routinesQuery.hasNextPage} isFetchingNextPage={routinesQuery.isFetchingNextPage} fetchNextPage={routinesQuery.fetchNextPage}/>
                            </>
                        )}
                    </div>
                </div>
            </SidePanel>
            {/* Figma 14 수업일지 / 루틴 */}
            <ConfirmModal isOpen={isOpen && isRoutineOpen} onClose={() => setIsRoutineOpen(false)} title={selectedRoutine?.title ?? ''} description={isSelected ? `${trainerUser.center_user.name} 회원에게 전달한 운동 순서입니다.` : null} cancelLabel={null} confirmLabel="회원 상세로" onConfirm={() => {
                setIsRoutineOpen(false);
                onClose();
            }}>
                {detailBox(selectedRoutine?.routine_exercises.map(routineExercise => {
                    const sets = routineExercise.routine_sets ?? [];

                    return sets.length > 0 ? `${routineExercise.exercise.name} · ${sets[0].reps}회 × ${sets.length}세트` : routineExercise.exercise.name;
                }).join('\n'))}
            </ConfirmModal>
        </>
    );
}
