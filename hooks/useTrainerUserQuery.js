import {useQuery} from "@tanstack/react-query";
import trainerUsersApi from "@/lib/api/trainer/trainerUsersApi";

/*
 * 트레이너의 담당 회원 한 명 (GET /api/trainer/users/{centerUser}, 설계 11 화면별 API 54)
 * 회원 상세(이름, 요약, 오늘의 PT, 코칭 메모)와 회원 루틴 제목의 회원 이름이 같이 쓴다. 오늘의 PT 를 그려서 staleTime 0 으로 매번 다시 받는다
 * 담당 회원 목록과 키 앞부분(['trainer', 'users'])이 같아 예약 수락, 코칭 메모 수정이 함께 무효화한다
 * centerUserId: 주소의 회원(CenterUser) id, canLoadCenterData: 지금 센터를 확인했는지 (useTrainerCenterStatus)
 * config: axios 설정 (회원 상세는 센터에서 삭제된 회원을 직접 안내하려고 다시시도 화면으로 보내지 않게 부른다)
 */
export default function useTrainerUserQuery(centerUserId, canLoadCenterData, config = {}) {
    return useQuery({
        queryKey: ['trainer', 'users', centerUserId],
        queryFn: () => trainerUsersApi.show(centerUserId, config).then(response => response.data.data),
        enabled: canLoadCenterData,
        staleTime: 0,
    });
}
