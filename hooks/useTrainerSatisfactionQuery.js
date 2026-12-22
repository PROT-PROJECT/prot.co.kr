import {useQuery} from "@tanstack/react-query";
import trainerSatisfactionApi from "@/lib/api/trainer/trainerSatisfactionApi";

// 트레이너 회원 만족도 (GET /api/trainer/satisfaction, 06). 마이의 회원 만족도 '신규 N'(new_count)과 회원 만족도 화면의 만족한 회원 수(satisfied_user_count)가 같이 쓴다
// 회원 만족도 화면을 열면(확인) 이 키를 무효화해 신규가 0 이 된다. 회원이 새로 좋아요를 누를 수 있어 기본 staleTime 을 따른다
export const trainerSatisfactionQueryKey = ['trainer', 'satisfaction'];

export default function useTrainerSatisfactionQuery() {
    return useQuery({
        queryKey: trainerSatisfactionQueryKey,
        queryFn: () => trainerSatisfactionApi.show().then(response => response.data.data),
    });
}
