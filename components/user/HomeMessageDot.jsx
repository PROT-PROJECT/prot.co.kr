'use client';

import {useQuery} from "@tanstack/react-query";
import HomeIconDot from "@/components/app/HomeIconDot";
import conversationsApi from "@/lib/api/conversationsApi";

export const unreadConversationCountQueryKey = ['conversations', 'unread-count'];

export default function HomeMessageDot({className}) {
    const {data, isLoading, isError} = useQuery({
        queryKey: unreadConversationCountQueryKey,
        queryFn: () => conversationsApi.unreadCount().then(res => res.data.data),
        staleTime: 0,
    });

    if (isLoading || isError) return null;

    if (data.unread_conversation_count === 0) return null;

    return <HomeIconDot className={className}/>;
}
