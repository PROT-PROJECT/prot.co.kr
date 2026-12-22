import {useRouter} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import trainerConversationsApi from "@/lib/api/trainer/trainerConversationsApi";

/*
 * 트레이너가 회원과의 대화를 열고 대화 상세(/trainer/messages/{id})로 간다 (12 POST /api/trainer/conversations)
 * 예약 요청 시트의 메시지 버튼이 쓴다 (회원정보의 메시지 버튼도 연동 때 같이 쓴다). 대화가 없으면 서버가 만들어서 대화 목록(['trainer', 'conversations'])을 무효화한다
 * 반환값의 mutate(centerUserId) 로 부르고, 이동할 때까지 버튼을 막을 수 있게 isPending 과 isSuccess 를 같이 준다
 */
export default function useOpenTrainerConversation() {
    const router = useRouter();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (centerUserId) => trainerConversationsApi.store({center_user_id: centerUserId}),
        onSuccess: (response) => {
            router.push(`/trainer/messages/${response.data.data.id}`);
            return queryClient.invalidateQueries({queryKey: ['trainer', 'conversations']});
        },
    });
}
