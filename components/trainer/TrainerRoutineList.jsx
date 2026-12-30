'use client';

import {useInfiniteQuery} from "@tanstack/react-query";
import InfinitePagination from "@/components/InfinitePagination";
import EmptyNotice from "@/components/app/EmptyNotice";
import {EmptyNoticeWithLink} from "@/components/app/EmptyNoticeLink";
import {RoutineListSkeleton, SelectableRoutineList} from "@/components/app/RoutineList";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import useTrainerUserQuery from "@/hooks/useTrainerUserQuery";
import trainerRoutinesApi from "@/lib/api/trainer/trainerRoutinesApi";
import {getNextPageParam, getTotal} from "@/lib/util/utils";

/*
 * 트레이너앱의 담당 회원에게 내가 쓴 일지(루틴) 카드 목록 (GET /api/trainer/routines?center_user_id=, 설계 09 화면별 API 64)
 * 회원 루틴(수정하기)과 수업 루틴 선택(수업 시작, 저장한 일지만)이 같이 쓴다. 카드를 누르면 그 카드가 선택되고 선택된 카드 아래에만 버튼이 보인다
 * 일지를 저장하면 ['trainer', 'routines'] 로 무효화한다 (회원 일지 작성)
 * 담당 회원 확인은 회원 상세(useTrainerUserQuery)를 받은 뒤에 일지를 불러서, 담당 회원이 아니면 두 API 가 같이 거절해 알림이 두 번 뜨지 않게 한다
 * 지금 센터가 없으면 부르지 않고 안내와 헬스장 추가하기 링크를 그린다 (NoCenterNotice)
 */

// centerUserId: 주소의 회원(CenterUser) id, onlySaved: 저장한 일지만 (임시저장 빼고), startLabel: 선택된 카드의 버튼 문구 (스켈레톤에도 그린다)
// renderAction: 선택된 카드의 일지를 받아 그 아래 버튼을 돌려준다, emptyNotice: 일지가 없을 때 안내, emptyLink: 안내 아래에 둘 이동 링크 {href, label} (없으면 안내만)
export default function TrainerRoutineList({centerUserId, onlySaved = false, startLabel, renderAction, emptyNotice, emptyLink = null}) {
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data: trainerUser, isError: isUserError, isFetching: isUserFetching} = useTrainerUserQuery(centerUserId, canLoadCenterData);
    const params = onlySaved ? {center_user_id: centerUserId, is_draft: 0} : {center_user_id: centerUserId};
    const {data, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['trainer', 'routines', params],
        queryFn: ({pageParam}) => trainerRoutinesApi.index({...params, page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled: canLoadCenterData && trainerUser !== undefined && !isUserFetching && !isUserError,
    });

    if (isChecked && !hasCenter) return <NoCenterNotice/>;
    if (isError || isUserError) return null;
    if (data === undefined) return <RoutineListSkeleton startLabel={startLabel}/>;
    if (getTotal(data) === 0) {
        return emptyLink === null
            ? <EmptyNotice className="text-center">{emptyNotice}</EmptyNotice>
            : <EmptyNoticeWithLink notice={emptyNotice} href={emptyLink.href} linkLabel={emptyLink.label} className={emptyLink.className} isCentered/>;
    }

    return (
        <>
            <SelectableRoutineList data={data} renderAction={renderAction}/>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}
