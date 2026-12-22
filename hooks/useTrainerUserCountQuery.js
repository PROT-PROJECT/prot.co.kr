import {useQuery} from "@tanstack/react-query";
import trainerUsersApi from "@/lib/api/trainer/trainerUsersApi";

// 담당 회원 수만 쓰므로 한 건만 받는다. 회원 목록 화면과 같은 ['trainer', 'users', form] 이라 회원을 더하고 지우는 곳이 같이 무효화한다
const userCountForm = {per_page: 1};

// 트레이너 담당 회원 수 (GET /api/trainer/users 의 meta.total). 홈 다음 수업 카드와 오늘의 일정이 등록 회원 없음 상태(1:11494)를 가른다
// enabled: 지금 센터를 확인했을 때만 부른다 (센터가 없으면 서버가 거절한다, useTrainerCenterStatus 의 canLoadCenterData)
export default function useTrainerUserCountQuery(enabled) {
    return useQuery({
        queryKey: ['trainer', 'users', userCountForm],
        queryFn: () => trainerUsersApi.index(userCountForm).then(response => response.data.meta.total),
        enabled,
    });
}
