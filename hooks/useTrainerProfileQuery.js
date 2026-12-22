import {useQuery} from "@tanstack/react-query";
import trainerProfileApi from "@/lib/api/trainer/trainerProfileApi";

// 트레이너앱 내 프로필 (GET /api/trainer/profile). 마이 카드, 내 프로필, 프로필 편집이 같이 쓴다. 프로필 저장이 이 키를 무효화한다
export const trainerProfileQueryKey = ['trainer', 'profile'];

// options: 쿼리 설정 (프로필 편집은 처음 값을 늘 새로 받게 staleTime 0 을 준다)
export default function useTrainerProfileQuery(options = {}) {
    return useQuery({
        queryKey: trainerProfileQueryKey,
        queryFn: () => trainerProfileApi.show().then(response => response.data.data),
        ...options,
    });
}
