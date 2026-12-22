import {useQuery} from "@tanstack/react-query";
import trainersApi from "@/lib/api/trainersApi";

// 회원앱 예약 옵션 (GET /api/trainers/{trainer}/booking-options, 07). 화면은 트레이너 등록 상품, PT 결제 두 묶음만 쓴다. 예약(옵션)의 상품 카드와 예약(일정)의 고른 상품(이름, 가격, 1회 시간)이 같은 쿼리를 쓴다
// id 는 주소에서 온 글자라 숫자로 맞춘 키를 쓴다 (['pt-booking-options', 1]). 신청내역의 취소는 ['pt-booking-options'] 앞부분으로 무효화한다
// 무료 체험 여부는 다른 신청, 트레이너의 수락과 반려로 바로 바뀌어 staleTime 0 으로 둔다 (07 화면별 API)
// config: axios 설정. 예약(일정)은 같은 거절(이 헬스장에서 예약할 수 없는 트레이너입니다)을 시간 칸 요청이 알림으로 띄워서 skipAlert 를 준다
export default function useBookingOptionsQuery(trainerId, config = {}) {
    return useQuery({
        queryKey: ['pt-booking-options', Number(trainerId)],
        queryFn: () => trainersApi.bookingOptions(trainerId, {}, config).then(response => response.data.data),
        staleTime: 0,
    });
}
