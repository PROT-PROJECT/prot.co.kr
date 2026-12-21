import {useRouter} from "next/navigation";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import trainerConversationsApi from "@/lib/api/trainer/trainerConversationsApi";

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
