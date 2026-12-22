import {useQuery} from "@tanstack/react-query";
import ptBookingsApi from "@/lib/api/ptBookingsApi";

// 회원 PT 예약 신청 한 건 (GET /api/pt-bookings/{id}, 07). 예약 상세(승인 대기), 예약 관리(확정), 예약 취소, 일정 변경 화면이 같이 쓴다
// 트레이너가 승인, 반려하거나 바꿀 수 있는 때(신청 뒤 24시간, 수업 시작 24시간 전)가 지나 값이 바뀌어서 늘 새로 받는다
// invalidatePtBookingSchedules 는 이 키를 넣지 않는다. 일정 변경 화면을 떠나기 전에 다시 받으면 바꿀 수 없게 된 신청으로 그려진다 (utils)
export const ptBookingQueryKey = (id) => ['pt-booking', Number(id)];

// id: 신청 id, getConfig: 부를 때마다 axios 설정을 돌려주는 함수 (일정 변경이 거절 뒤 다시 받을 때 알림 없이 부르고, 예약 상세와 일정 변경은 지운 신청을 직접 안내하려고 다시시도 화면으로 보내지 않게 부른다)
export default function usePtBookingQuery(id, getConfig = () => ({})) {
    return useQuery({
        queryKey: ptBookingQueryKey(id),
        queryFn: () => ptBookingsApi.show(id, getConfig()).then(response => response.data.data),
        staleTime: 0,
    });
}
