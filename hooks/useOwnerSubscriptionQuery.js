import {useQuery} from "@tanstack/react-query";
import {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerSubscriptionApi from "@/lib/api/owner/ownerSubscriptionApi";

// 이용요금 구독과 결제 내역의 쿼리 키 앞부분. 구독은 'detail', 결제 내역은 'payments' 를 붙인다
export const ownerSubscriptionQueryKey = ['owner', 'subscription'];

// 결제 결과를 확인하는 동안 구독을 다시 받는 간격
const CONFIRMING_REFETCH_INTERVAL = 5000;

// 되풀이해 다시 받는 요청이 실패해도 보던 화면을 그대로 두고 다음 차례에 다시 받는다 (대화 화면의 backgroundRequestConfig 와 같다)
const backgroundRequestConfig = {skipErrorPage: true, skipAlert: true};

// 결제 결과를 확인하고 있는지. 받기 전이면 아니다
const isConfirming = (subscription) => subscription !== undefined && subscription.has_confirming_payment === 1;

// 카드 등록, 결제, 해지처럼 구독이 바뀌는 요청 뒤에 부른다. 구독과 결제 내역, 이용할 수 있는지를 담은 지금 센터 정보와 지점 목록을 다시 받는다
export const invalidateOwnerSubscription = (queryClient) => Promise.all([
    queryClient.invalidateQueries({queryKey: ownerSubscriptionQueryKey}),
    queryClient.invalidateQueries({queryKey: ownerCenterQueryKey}),
    queryClient.invalidateQueries({queryKey: ['owner', 'centers']}),
]);

// 지금 센터의 계약 조건 (없으면 null). 계약 조건을 모르는 예전 서버(404)는 조건이 없는 것으로 둔다
// 다른 실패는 조건이 있는지 모르는 것이라 data 를 비워 둔다. 없는 것으로 두면 계약 센터에 결제 버튼이 보인다
export function useOwnerContractQuery() {
    return useQuery({
        queryKey: [...ownerSubscriptionQueryKey, 'contract'],
        queryFn: () => ownerSubscriptionApi.contract({}, backgroundRequestConfig).then(response => response.data.data, error => {
            if (error.response?.status === 404) return null;
            throw error;
        }),
        retry: false,
    });
}

/*
 * 대표 지금 센터가 프로티에 내는 월 이용요금의 구독 (GET /api/owner/subscription, 고객 답 12-14). 설정의 요금 결제 화면이 쓴다
 * 토스페이먼츠의 답을 받지 못해 결제 결과를 확인하는 동안(has_confirming_payment)은 5초마다 다시 받는다
 * 안내 배너처럼 다른 화면에서는 지금 센터 정보(useOwnerCenterQuery)의 subscription 을 쓴다
 */
export default function useOwnerSubscriptionQuery() {
    return useQuery({
        queryKey: [...ownerSubscriptionQueryKey, 'detail'],
        queryFn: ({client, queryKey}) => ownerSubscriptionApi.show({}, isConfirming(client.getQueryData(queryKey)) ? backgroundRequestConfig : {}).then(response => response.data.data),
        refetchInterval: query => (isConfirming(query.state.data) ? CONFIRMING_REFETCH_INTERVAL : false),
    });
}
