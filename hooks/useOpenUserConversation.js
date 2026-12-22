import {useRouter} from "next/navigation";
import {useMutation} from "@tanstack/react-query";
import conversationsApi from "@/lib/api/conversationsApi";

/*
 * 회원이 트레이너와의 대화를 열고(POST /api/conversations, 있으면 그 대화) 그 대화(/messages/{id})로 간다 (12 프론트 연동 1)
 * 트레이너 화면 아래 메시지 버튼(TrainerActionBar)과 신청내역 반려 카드의 [문의하기](PtBookingList)가 쓴다
 * 휴직, 퇴사한 트레이너처럼 지금 헬스장에서 대화할 수 없는 트레이너면 서버 문구를 axiosInstance 가 알림으로 띄운다
 * 대화 목록은 메시지가 있는 대화만 보여 주고(12) 대화를 열기만 해서는 메시지가 생기지 않아, 무효화할 쿼리가 없다
 * 반환값의 mutate(trainerId) 로 부르고, 대화 화면으로 옮겨 가기 전까지 버튼을 막을 수 있게 isPending 과 isSuccess 를 같이 본다
 */
export default function useOpenUserConversation() {
    const router = useRouter();

    return useMutation({
        mutationFn: (trainerId) => conversationsApi.store({trainer_id: trainerId}).then(res => res.data.data),
        onSuccess: (conversation) => router.push(`/messages/${conversation.id}`),
    });
}
