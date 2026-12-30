import {useQuery} from "@tanstack/react-query";
import trainerConversationsApi from "@/lib/api/trainer/trainerConversationsApi";

// 트레이너가 넣은 대화 신고 (계정 관리의 줄과 내역 화면). 실패는 화면이 알린다
export default function useTrainerReportsQuery() {
    return useQuery({
        queryKey: ['trainer', 'conversation-reports'],
        queryFn: () => trainerConversationsApi.myReports({skipErrorPage: true, skipAlert: true, skipNotFoundPage: true}).then(response => response.data.data),
        retry: false,
    });
}
