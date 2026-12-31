import {useQuery} from "@tanstack/react-query";
import trainerChangeRequestsApi from "@/lib/api/trainer/trainerChangeRequestsApi";

// 트레이너가 받은 시간 변경 요청. 신청 목록, 승인 화면과 승인 대기 수(useTrainerPendingBookingCountQuery)가 같이 쓴다
// 요청 API 가 없는 서버(404)가 있어 알림과 오류 화면 없이 부른다
export const findPendingChangeRequest = (requests, bookingId) => requests?.find(request => request.status === 'PENDING' && request.pt_booking_id === Number(bookingId));

export default function useTrainerChangeRequestsQuery(enabled = true) {
    return useQuery({
        queryKey: ['trainer', 'change-requests'],
        queryFn: () => trainerChangeRequestsApi.index({skipAlert: true, skipErrorPage: true}).then(response => response.data.data),
        enabled,
        retry: false,
        staleTime: 0,
    });
}
