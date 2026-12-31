import {useQuery} from "@tanstack/react-query";
import paymentsApi from "@/lib/api/paymentsApi";

// 내 결제·환불 내역. 내역 API 가 없는 서버에서는 화면이 조용히 줄을 감춘다
export default function useMyPaymentsQuery() {
    return useQuery({
        queryKey: ['user', 'payments'],
        queryFn: () => paymentsApi.mine({skipErrorPage: true, skipAlert: true, skipNotFoundPage: true}).then(response => response.data.data),
        retry: false,
    });
}
