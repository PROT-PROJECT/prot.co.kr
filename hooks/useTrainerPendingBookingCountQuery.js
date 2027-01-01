import {useQuery} from "@tanstack/react-query";
import useTrainerChangeRequestsQuery from "@/hooks/useTrainerChangeRequestsQuery";
import trainerPtBookingsApi from "@/lib/api/trainer/trainerPtBookingsApi";

// 트레이너가 받은 승인 대기 신청 수 (GET /api/trainer/pt-bookings?is_responded=0 의 meta.total). 홈 승인 대기 카드와 일정 화면 수업 예약 승인 아이콘의 점이 같이 쓴다
// 수만 쓰므로 한 건만 받는다. 신청 목록 화면과 같은 ['trainer', 'pt-bookings', form] 이라 수락, 반려가 같이 무효화한다 (useTrainerBookingResponse)
// 회원이 새로 신청할 수 있어 신청 목록처럼 화면에 들어올 때마다 다시 받는다 (staleTime 0, 설계 07)
// 지금 센터가 없으면 서버가 거절해서 센터를 확인한 뒤에만 부른다 (useTrainerCenterStatus 의 canLoadCenterData)
const pendingBookingForm = {is_responded: 0, per_page: 1};

export default function useTrainerPendingBookingCountQuery(canLoadCenterData) {
    const {data: bookingCount, isError} = useQuery({
        queryKey: ['trainer', 'pt-bookings', pendingBookingForm],
        queryFn: () => trainerPtBookingsApi.index(pendingBookingForm).then(response => response.data.meta.total),
        enabled: canLoadCenterData,
        staleTime: 0,
    });
    // 확정 수업의 시간 변경 요청도 승인할 것이라 같이 센다. 받지 못하면 예약 신청 수만 쓴다
    const {data: changeRequests} = useTrainerChangeRequestsQuery(canLoadCenterData);
    const changeCount = changeRequests?.filter(request => request.status === 'PENDING').length ?? 0;

    return {data: bookingCount === undefined ? undefined : bookingCount + changeCount, isError};
}
