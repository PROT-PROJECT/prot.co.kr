import {useRouter} from "next/navigation";
import {useMutation} from "@tanstack/react-query";
import conversationsApi from "@/lib/api/conversationsApi";

export default function useOpenUserConversation() {
    const router = useRouter();

    return useMutation({
        mutationFn: (trainerId) => conversationsApi.store({trainer_id: trainerId}).then(res => res.data.data),
        onSuccess: (conversation) => router.push(`/messages/${conversation.id}`),
    });
}
