import {useQuery} from "@tanstack/react-query";
import {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerCenterUsersApi from "@/lib/api/owner/ownerCenterUsersApi";

// 회원을 더하거나 고치거나 지운 뒤 다시 받는다. 회원 수와 표(['owner', 'center-users']), 왼쪽 메뉴 회원 수(지금 센터 정보), 대시보드 KPI (회원 관리 표, 회원 추가, 수정 모달)
export const invalidateOwnerCenterUsers = (queryClient) => Promise.all([
    queryClient.invalidateQueries({queryKey: ['owner', 'center-users']}),
    queryClient.invalidateQueries({queryKey: ownerCenterQueryKey}),
    queryClient.invalidateQueries({queryKey: ['owner', 'dashboard', 'kpi']}),
]);

/*
 * 대표 회원 수 (11). 회원 관리 숫자 카드와 상태 탭 인원이 같이 쓴다
 * total_count, joined_this_month_count, pt_active_count, re_registration_rate(끝난 일반 PT 이용권이 있는 회원이 없으면 null), status_counts{ACTIVE, EXPIRING, EXPIRED, DORMANT}
 * 회원을 더하거나 지우면 ['owner', 'center-users'] 로 같이 무효화된다 (invalidateOwnerCenterUsers)
 */
export default function useOwnerCenterUserSummaryQuery() {
    return useQuery({
        queryKey: ['owner', 'center-users', 'summary'],
        queryFn: () => ownerCenterUsersApi.summary().then(response => response.data.data),
    });
}
